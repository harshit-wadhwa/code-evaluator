import { ReviewReport, ReviewFinding } from '@code-reviewer/shared';

export class ReportService {
  generateMarkdown(report: ReviewReport): string {
    const lines: string[] = [
      `# Code Review Report`,
      ``,
      `**Date:** ${report.createdAt}`,
      `**Input Type:** ${report.inputType}`,
      `**Language:** ${report.language}`,
      ``,
      `## Scores`,
      ``,
      `| Metric | Score |`,
      `|--------|-------|`,
      `| Overall | ${report.scores.overall}/100 |`,
      `| Security | ${report.scores.security}/100 |`,
      `| Maintainability | ${report.scores.maintainability}/100 |`,
      `| Performance | ${report.scores.performance}/100 |`,
      `| Readability | ${report.scores.readability}/100 |`,
      ``,
      `## Summary`,
      ``,
      report.summary.summary,
      ``,
      `**Total Findings:** ${report.summary.totalFindings} (${report.staticAnalysisCount} static, ${report.aiAnalysisCount} AI)`,
      ``,
    ];

    const categories = ['bug', 'security', 'code-quality', 'static-analysis'] as const;
    for (const cat of categories) {
      const catFindings = report.findings.filter((f) => f.category === cat);
      if (catFindings.length === 0) continue;
      lines.push(`## ${this.categoryLabel(cat)} (${catFindings.length})`, ``);
      for (const f of catFindings) {
        lines.push(...this.findingToMarkdown(f));
      }
    }

    return lines.join('\n');
  }

  generateHtml(report: ReviewReport): string {
    const findingsHtml = report.findings
      .map((f) => this.findingToHtml(f))
      .join('\n');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Code Review Report</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 900px; margin: 0 auto; padding: 2rem; color: #1a1a1a; }
    h1 { border-bottom: 2px solid #e5e5e5; padding-bottom: 0.5rem; }
    .scores { display: grid; grid-template-columns: repeat(5, 1fr); gap: 1rem; margin: 1.5rem 0; }
    .score-card { background: #f8f9fa; border-radius: 8px; padding: 1rem; text-align: center; }
    .score-value { font-size: 2rem; font-weight: bold; }
    .finding { border-left: 4px solid #ccc; padding: 1rem; margin: 1rem 0; background: #fafafa; border-radius: 0 8px 8px 0; }
    .severity-critical { border-color: #dc2626; }
    .severity-high { border-color: #ea580c; }
    .severity-medium { border-color: #ca8a04; }
    .severity-low { border-color: #2563eb; }
    .severity-info { border-color: #6b7280; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; }
    pre { background: #1e1e1e; color: #d4d4d4; padding: 1rem; border-radius: 6px; overflow-x: auto; font-size: 0.85rem; }
    .meta { color: #6b7280; font-size: 0.875rem; }
  </style>
</head>
<body>
  <h1>Code Review Report</h1>
  <p class="meta">${report.createdAt} | ${report.inputType} | ${report.language}</p>
  <div class="scores">
    ${this.scoreCard('Overall', report.scores.overall)}
    ${this.scoreCard('Security', report.scores.security)}
    ${this.scoreCard('Maintainability', report.scores.maintainability)}
    ${this.scoreCard('Performance', report.scores.performance)}
    ${this.scoreCard('Readability', report.scores.readability)}
  </div>
  <h2>Summary</h2>
  <p>${report.summary.summary}</p>
  <p class="meta">${report.summary.totalFindings} findings (${report.staticAnalysisCount} static, ${report.aiAnalysisCount} AI)</p>
  <h2>Findings</h2>
  ${findingsHtml}
</body>
</html>`;
  }

  private scoreCard(label: string, value: number): string {
    const color = value >= 80 ? '#16a34a' : value >= 60 ? '#ca8a04' : '#dc2626';
    return `<div class="score-card"><div class="score-value" style="color:${color}">${value}</div><div>${label}</div></div>`;
  }

  private categoryLabel(cat: string): string {
    const labels: Record<string, string> = {
      bug: 'Bugs',
      security: 'Security',
      'code-quality': 'Code Quality',
      'static-analysis': 'Static Analysis',
    };
    return labels[cat] || cat;
  }

  private findingToMarkdown(f: ReviewFinding): string[] {
    return [
      `### [${f.severity.toUpperCase()}] ${f.title}`,
      ``,
      `**File:** ${f.file}${f.line ? `:${f.line}` : ''}`,
      `**Confidence:** ${f.confidence}`,
      ``,
      f.description,
      ``,
      f.explanation ? `> ${f.explanation}` : '',
      f.suggestedFix ? `\n**Suggested Fix:** ${f.suggestedFix}` : '',
      f.codeSnippet ? `\n\`\`\`\n${f.codeSnippet}\n\`\`\`` : '',
      ``,
      `---`,
      ``,
    ].filter(Boolean) as string[];
  }

  private findingToHtml(f: ReviewFinding): string {
    return `<div class="finding severity-${f.severity}">
      <span class="badge">${f.severity}</span>
      <span class="badge">${f.category}</span>
      <h3>${this.escape(f.title)}</h3>
      <p class="meta">${this.escape(f.file)}${f.line ? `:${f.line}` : ''} | confidence: ${f.confidence}</p>
      <p>${this.escape(f.description)}</p>
      ${f.explanation ? `<p><em>${this.escape(f.explanation)}</em></p>` : ''}
      ${f.suggestedFix ? `<p><strong>Fix:</strong> ${this.escape(f.suggestedFix)}</p>` : ''}
      ${f.codeSnippet ? `<pre>${this.escape(f.codeSnippet)}</pre>` : ''}
    </div>`;
  }

  private escape(text: string): string {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}

export const reportService = new ReportService();
