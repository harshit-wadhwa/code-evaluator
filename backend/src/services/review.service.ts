import fs from 'fs';
import path from 'path';
import { ReviewReport, ReviewRequest, SourceFile } from '@code-reviewer/shared';
import { config } from '../config';
import { generateId } from '../utils/helpers';
import { inputService } from './input.service';
import { githubService } from '../providers/github/github.service';
import { staticAnalysisService } from '../providers/static-analysis/static-analysis.service';
import { contextBuilder } from '../context-builder/context-builder';
import { reviewOrchestrator } from '../orchestrator/review-orchestrator';
import { findingAggregator } from '../aggregator/finding-aggregator';
import { reportService } from './report.service';
import { detectLanguage } from '../utils/helpers';

const reportStore = new Map<string, ReviewReport>();

export class ReviewService {
  async reviewPaste(code: string, filename?: string, language?: string): Promise<ReviewReport> {
    const parsed = inputService.parsePaste(code, filename, language);
    return this.executeReview(parsed.type, parsed.primaryFiles, undefined, undefined);
  }

  async reviewFile(filePath: string, originalName: string): Promise<ReviewReport> {
    const parsed = inputService.parseFile(filePath, originalName);
    return this.executeReview(parsed.type, parsed.primaryFiles, undefined, undefined);
  }

  async reviewZip(zipPath: string, targetFile?: string): Promise<ReviewReport> {
    const parsed = inputService.parseZip(zipPath, targetFile);
    const allFiles = parsed.projectRoot ? inputService.getAllProjectFiles(parsed.projectRoot) : undefined;
    return this.executeReview(parsed.type, parsed.primaryFiles, allFiles, undefined);
  }

  async reviewGitHubPr(
    owner: string,
    repo: string,
    prNumber: number,
    accessToken?: string
  ): Promise<ReviewReport> {
    const prInfo = await githubService.fetchPR(owner, repo, prNumber, accessToken);
    const primaryFiles: SourceFile[] = prInfo.changedFiles
      .filter((f) => f.content)
      .map((f) => ({
        path: f.filename,
        content: f.content!,
        language: detectLanguage(f.filename),
        isChanged: true,
      }));

    if (primaryFiles.length === 0) {
      throw new Error('No reviewable code files found in this PR');
    }

    return this.executeReview(
      'github-pr',
      primaryFiles,
      primaryFiles,
      { prTitle: prInfo.title, prDescription: prInfo.description }
    );
  }

  async reviewGitHubPrUrl(url: string, accessToken?: string): Promise<ReviewReport> {
    const parsed = inputService.parseGitHubPrUrl(url);
    if (!parsed.githubInfo) throw new Error('Invalid PR URL');
    return this.reviewGitHubPr(
      parsed.githubInfo.owner,
      parsed.githubInfo.repo,
      parsed.githubInfo.prNumber,
      accessToken
    );
  }

  getReport(id: string): ReviewReport | undefined {
    return reportStore.get(id);
  }

  private async executeReview(
    inputType: ReviewReport['inputType'],
    primaryFiles: SourceFile[],
    allProjectFiles?: SourceFile[],
    prMetadata?: { prTitle?: string; prDescription?: string }
  ): Promise<ReviewReport> {
    const workDir = path.join(config.tempDir, generateId());
    fs.mkdirSync(workDir, { recursive: true });

    try {
      const staticResults = await staticAnalysisService.analyze(primaryFiles, workDir);
      const staticFindings = staticAnalysisService.normalize(staticResults);

      const context = contextBuilder.build(
        inputType,
        primaryFiles,
        allProjectFiles,
        staticFindings,
        prMetadata
      );

      let agentFindings: typeof staticFindings = [];
      if (config.geminiApiKey && config.geminiApiKey !== 'your_gemini_api_key_here') {
        const agentResults = await reviewOrchestrator.runReview(context);
        agentFindings = agentResults.flatMap((r) => r.findings);
      } else {
        agentFindings = [
          {
            id: generateId(),
            category: 'static-analysis' as const,
            severity: 'info' as const,
            confidence: 'high' as const,
            file: 'system',
            title: 'ai-review-skipped',
            description: 'AI review skipped: GEMINI_API_KEY not configured. Static analysis results only.',
            explanation: 'Set GEMINI_API_KEY in .env to enable AI multi-agent review.',
            source: 'static-analysis' as const,
          },
        ];
      }

      const allFindings = findingAggregator.merge(staticFindings, agentFindings);
      const scores = findingAggregator.computeScores(allFindings);
      const summary = findingAggregator.buildSummary(allFindings);

      const report: ReviewReport = {
        id: generateId(),
        inputType,
        createdAt: new Date().toISOString(),
        language: primaryFiles[0]?.language || 'typescript',
        scores,
        summary,
        findings: allFindings,
        staticAnalysisCount: staticFindings.length,
        aiAnalysisCount: agentFindings.filter((f) => f.source !== 'static-analysis').length,
      };

      report.markdown = reportService.generateMarkdown(report);
      report.html = reportService.generateHtml(report);

      reportStore.set(report.id, report);
      return report;
    } finally {
      fs.rmSync(workDir, { recursive: true, force: true });
    }
  }
}

export const reviewService = new ReviewService();
