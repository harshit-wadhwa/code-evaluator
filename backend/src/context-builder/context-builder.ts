import { ReviewContext, ReviewInputType, SourceFile, ReviewFinding } from '@code-reviewer/shared';
import { config } from '../config';
import { parserService } from '../providers/parser/parser.service';
import { detectLanguage, truncateToTokenBudget } from '../utils/helpers';

export class ContextBuilder {
  build(
    inputType: ReviewInputType,
    primaryFiles: SourceFile[],
    allProjectFiles?: SourceFile[],
    staticFindings: ReviewFinding[] = [],
    metadata?: { prTitle?: string; prDescription?: string }
  ): ReviewContext {
    const language = primaryFiles[0]?.language || 'typescript';
    let relatedFiles: SourceFile[] = [];

    if (allProjectFiles && allProjectFiles.length > 0 && (inputType === 'zip' || inputType === 'github-pr')) {
      const fileMap = new Map(allProjectFiles.map((f) => [f.path, f.content]));
      const primaryPaths = new Set(primaryFiles.map((f) => f.path));
      const relatedPaths = parserService.extractDependencies(
        primaryFiles.map((f) => ({ path: f.path, content: f.content })),
        fileMap,
        config.context.maxDepth
      );

      relatedFiles = relatedPaths
        .filter((p) => !primaryPaths.has(p) && fileMap.has(p))
        .slice(0, config.context.maxFiles)
        .map((p) => ({
          path: p,
          content: fileMap.get(p)!,
          language: detectLanguage(p),
        }));
    }

    const allFiles = [...primaryFiles, ...relatedFiles];
    const truncated = truncateToTokenBudget(
      allFiles.map((f) => ({ path: f.path, content: f.content })),
      config.context.maxTokenBudget
    );
    const truncatedPaths = new Set(truncated.map((f) => f.path));

    return {
      primaryFiles: primaryFiles.map((f) =>
        truncatedPaths.has(f.path) ? f : { ...f, content: f.content.slice(0, 2000) + '\n// ... truncated' }
      ),
      relatedFiles: relatedFiles.filter((f) => truncatedPaths.has(f.path)),
      staticFindings,
      metadata: {
        inputType,
        language,
        totalFiles: primaryFiles.length + relatedFiles.length,
        prTitle: metadata?.prTitle,
        prDescription: metadata?.prDescription,
      },
    };
  }

  toPromptContext(context: ReviewContext): string {
    const sections: string[] = [];

    if (context.metadata.prTitle) {
      sections.push(`PR Title: ${context.metadata.prTitle}`);
      if (context.metadata.prDescription) {
        sections.push(`PR Description: ${context.metadata.prDescription}`);
      }
    }

    sections.push('=== PRIMARY FILES (CHANGED/REVIEW TARGET) ===');
    for (const file of context.primaryFiles) {
      sections.push(`\n--- ${file.path} (${file.language}) ---\n${file.content}`);
    }

    if (context.relatedFiles.length > 0) {
      sections.push('\n=== RELATED FILES (DEPENDENCIES) ===');
      for (const file of context.relatedFiles) {
        sections.push(`\n--- ${file.path} (${file.language}) ---\n${file.content}`);
      }
    }

    if (context.staticFindings.length > 0) {
      sections.push('\n=== STATIC ANALYSIS FINDINGS ===');
      for (const f of context.staticFindings.slice(0, 20)) {
        sections.push(`[${f.severity}] ${f.file}:${f.line || '?'} - ${f.title}: ${f.description}`);
      }
    }

    return sections.join('\n');
  }
}

export const contextBuilder = new ContextBuilder();
