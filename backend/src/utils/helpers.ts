import { v4 as uuidv4 } from 'uuid';
import {
  ReviewFinding,
  Severity,
  FindingCategory,
  Confidence,
} from '@code-reviewer/shared';

const EXTENSION_LANGUAGE_MAP: Record<string, string> = {
  '.js': 'javascript',
  '.jsx': 'javascript',
  '.mjs': 'javascript',
  '.cjs': 'javascript',
  '.ts': 'typescript',
  '.tsx': 'typescript',
};

export function detectLanguage(filename: string, content?: string): string {
  const ext = filename.includes('.') ? '.' + filename.split('.').pop()!.toLowerCase() : '';
  if (EXTENSION_LANGUAGE_MAP[ext]) return EXTENSION_LANGUAGE_MAP[ext];

  if (content) {
    if (content.includes('interface ') || content.includes(': string') || content.includes(': number')) {
      return 'typescript';
    }
  }
  return 'javascript';
}

export function generateId(): string {
  return uuidv4();
}

export function parseGitHubPrUrl(url: string): { owner: string; repo: string; prNumber: number } | null {
  const patterns = [
    /github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/,
    /github\.com\/([^/]+)\/([^/]+)\/pulls\/(\d+)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return { owner: match[1], repo: match[2].replace(/\.git$/, ''), prNumber: parseInt(match[3], 10) };
    }
  }
  return null;
}

export function severityWeight(severity: Severity): number {
  const weights: Record<Severity, number> = {
    critical: 5,
    high: 4,
    medium: 3,
    low: 2,
    info: 1,
  };
  return weights[severity];
}

export function normalizeSeverity(level: string): Severity {
  const lower = level.toLowerCase();
  if (['critical', 'error', 'fatal'].includes(lower)) return 'critical';
  if (['high', 'warning'].includes(lower)) return 'high';
  if (['medium', 'moderate'].includes(lower)) return 'medium';
  if (['low', 'minor'].includes(lower)) return 'low';
  return 'info';
}

export function createFinding(
  partial: Partial<ReviewFinding> & Pick<ReviewFinding, 'title' | 'description' | 'category' | 'source'>
): ReviewFinding {
  return {
    id: generateId(),
    severity: partial.severity || 'medium',
    confidence: partial.confidence || 'medium',
    file: partial.file || 'unknown',
    line: partial.line,
    endLine: partial.endLine,
    title: partial.title,
    description: partial.description,
    explanation: partial.explanation || partial.description,
    suggestedFix: partial.suggestedFix,
    codeSnippet: partial.codeSnippet,
    category: partial.category,
    source: partial.source,
  };
}

export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

export function truncateToTokenBudget(files: Array<{ path: string; content: string }>, maxTokens: number): Array<{ path: string; content: string }> {
  let used = 0;
  const result: Array<{ path: string; content: string }> = [];
  for (const file of files) {
    const tokens = estimateTokens(file.content);
    if (used + tokens > maxTokens) {
      const remaining = maxTokens - used;
      if (remaining > 100) {
        result.push({ path: file.path, content: file.content.slice(0, remaining * 4) + '\n// ... truncated' });
      }
      break;
    }
    result.push(file);
    used += tokens;
  }
  return result;
}

export const SUPPORTED_LANGUAGES = ['javascript', 'typescript'];

export function isSupportedLanguage(lang: string): boolean {
  return SUPPORTED_LANGUAGES.includes(lang.toLowerCase());
}

export function categoryFromAgent(agent: string): FindingCategory {
  if (agent === 'bug') return 'bug';
  if (agent === 'security') return 'security';
  return 'code-quality';
}

export function confidenceFromString(val: string): Confidence {
  const lower = val.toLowerCase();
  if (lower === 'high') return 'high';
  if (lower === 'low') return 'low';
  return 'medium';
}
