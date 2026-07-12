import fs from 'fs';
import path from 'path';
import { execSync, execFileSync } from 'child_process';
import { ReviewFinding, StaticAnalysisResult } from '@code-reviewer/shared';
import { createFinding, normalizeSeverity, generateId } from '../../utils/helpers';

export class StaticAnalysisService {
  async analyze(files: Array<{ path: string; content: string; language: string }>, workDir: string): Promise<StaticAnalysisResult[]> {
    fs.mkdirSync(workDir, { recursive: true });

    for (const file of files) {
      const filePath = path.join(workDir, file.path);
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, file.content);
    }

    const results: StaticAnalysisResult[] = [];

    results.push(await this.runEslint(workDir, files));
    results.push(await this.runTypeScript(workDir, files));
    results.push(await this.runSemgrep(workDir));

    return results;
  }

  private async runEslint(workDir: string, files: Array<{ path: string }>): Promise<StaticAnalysisResult> {
    const findings: ReviewFinding[] = [];
    try {
      const eslintConfig = {
        languageOptions: {
          ecmaVersion: 2022,
          sourceType: 'module',
          parserOptions: { ecmaFeatures: { jsx: true } },
        },
        rules: {
          'no-unused-vars': 'warn',
          'no-undef': 'error',
          'no-console': 'warn',
          'eqeqeq': 'warn',
          'no-eval': 'error',
          'no-implied-eval': 'error',
        },
      };
      fs.writeFileSync(path.join(workDir, 'eslint.config.mjs'), `export default ${JSON.stringify(eslintConfig, null, 2)};`);

      const eslintArgs = files.map((f) => f.path);
      const output = execFileSync('npx', ['eslint', ...eslintArgs, '--format', 'json'], {
        cwd: workDir,
        encoding: 'utf-8',
        timeout: 30000,
        shell: true,
      }).trim();

      const parsed = JSON.parse(output || '[]') as Array<{
        filePath: string;
        messages: Array<{ line: number; endLine?: number; message: string; ruleId: string | null; severity: number }>;
      }>;

      for (const fileResult of parsed) {
        if (!fileResult.filePath) continue;
        const relPath = this.toRelPath(workDir, fileResult.filePath, files);
        for (const msg of fileResult.messages) {
          findings.push(
            createFinding({
              category: msg.ruleId?.includes('security') ? 'security' : 'static-analysis',
              severity: msg.severity === 2 ? 'high' : 'medium',
              confidence: 'high',
              file: relPath,
              line: msg.line,
              endLine: msg.endLine,
              title: msg.ruleId || 'eslint-issue',
              description: msg.message,
              explanation: `ESLint rule ${msg.ruleId || 'unknown'} triggered`,
              source: 'static-analysis',
            })
          );
        }
      }
    } catch (err) {
      findings.push(
        createFinding({
          category: 'static-analysis',
          severity: 'info',
          confidence: 'low',
          file: 'system',
          title: 'eslint-skipped',
          description: `ESLint analysis skipped: ${err instanceof Error ? err.message : 'unknown error'}`,
          source: 'static-analysis',
        })
      );
    }
    return { tool: 'eslint', findings };
  }

  private async runTypeScript(workDir: string, files: Array<{ path: string }>): Promise<StaticAnalysisResult> {
    const findings: ReviewFinding[] = [];
    try {
      const tsFiles = files.filter((f) => /\.tsx?$/.test(f.path));
      if (tsFiles.length === 0) return { tool: 'typescript', findings };

      const tsconfig = {
        compilerOptions: {
          target: 'ES2020',
          module: 'ESNext',
          strict: true,
          noEmit: true,
          jsx: 'react',
          esModuleInterop: true,
          skipLibCheck: true,
          allowJs: true,
        },
        include: tsFiles.map((f) => f.path),
      };
      fs.writeFileSync(path.join(workDir, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2));

      const output = execSync('npx tsc --noEmit --pretty false 2>&1 || echo ""', {
        cwd: workDir,
        encoding: 'utf-8',
        timeout: 30000,
        shell: 'cmd.exe',
      });

      const lines = output.split('\n').filter((l) => l.includes('error TS'));
      for (const line of lines) {
        const match = line.match(/(.+?)\((\d+),(\d+)\):\s*error\s*(TS\d+):\s*(.+)/);
        if (match) {
          const relPath = this.toRelPath(workDir, match[1], files);
          findings.push(
            createFinding({
              category: 'static-analysis',
              severity: 'high',
              confidence: 'high',
              file: relPath,
              line: parseInt(match[2], 10),
              title: match[4],
              description: match[5],
              explanation: `TypeScript compiler error ${match[4]}`,
              source: 'static-analysis',
            })
          );
        }
      }
    } catch {
      // TSC may exit non-zero with errors - that's expected
    }
    return { tool: 'typescript', findings };
  }

  private async runSemgrep(workDir: string): Promise<StaticAnalysisResult> {
    const findings: ReviewFinding[] = [];
    try {
      const output = execSync(
        'npx semgrep --config=auto --json --quiet . 2>nul || echo "{\\"results\\":[]}"',
        { cwd: workDir, encoding: 'utf-8', timeout: 60000, shell: 'cmd.exe' }
      ).trim();

      const parsed = JSON.parse(output || '{"results":[]}') as {
        results: Array<{
          check_id: string;
          path: string;
          start: { line: number };
          end: { line: number };
          extra: { message: string; severity: string };
        }>;
      };

      for (const result of parsed.results || []) {
        findings.push(
          createFinding({
            category: result.check_id.includes('security') || result.check_id.includes('xss') ? 'security' : 'static-analysis',
            severity: normalizeSeverity(result.extra.severity),
            confidence: 'high',
            file: result.path.replace(/\\/g, '/'),
            line: result.start.line,
            endLine: result.end.line,
            title: result.check_id,
            description: result.extra.message,
            explanation: `Semgrep rule: ${result.check_id}`,
            source: 'static-analysis',
          })
        );
      }
    } catch {
      findings.push(
        createFinding({
          category: 'static-analysis',
          severity: 'info',
          confidence: 'low',
          file: 'system',
          title: 'semgrep-skipped',
          description: 'Semgrep analysis skipped (not installed or timed out)',
          source: 'static-analysis',
        })
      );
    }
    return { tool: 'semgrep', findings };
  }

  normalize(results: StaticAnalysisResult[]): ReviewFinding[] {
    const all = results.flatMap((r) => r.findings);
    const seen = new Set<string>();
    return all.filter((f) => {
      const key = `${f.file}:${f.line}:${f.title}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  private toRelPath(workDir: string, filePath: string, files: Array<{ path: string }>): string {
    const matched = files.find((f) => filePath.replace(/\\/g, '/').endsWith(f.path.replace(/\\/g, '/')));
    if (matched) return matched.path;
    try {
      const rel = path.relative(workDir, filePath).replace(/\\/g, '/');
      if (rel && !rel.startsWith('..')) return rel;
    } catch {
      // ignore path resolution errors
    }
    return path.basename(filePath);
  }
}

export const staticAnalysisService = new StaticAnalysisService();
