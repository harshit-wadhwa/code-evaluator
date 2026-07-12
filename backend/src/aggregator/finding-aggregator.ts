import { ReviewFinding, ReviewScores, ReviewSummary, Severity } from '@code-reviewer/shared';
import { severityWeight } from '../utils/helpers';

export class FindingAggregator {
  merge(staticFindings: ReviewFinding[], agentFindings: ReviewFinding[]): ReviewFinding[] {
    const all = [...staticFindings, ...agentFindings];
    const seen = new Map<string, ReviewFinding>();

    for (const finding of all) {
      const key = this.dedupeKey(finding);
      const existing = seen.get(key);
      if (!existing || severityWeight(finding.severity) > severityWeight(existing.severity)) {
        seen.set(key, finding);
      }
    }

    return Array.from(seen.values()).sort(
      (a, b) => severityWeight(b.severity) - severityWeight(a.severity)
    );
  }

  private dedupeKey(f: ReviewFinding): string {
    const lineKey = f.line ? `:${f.line}` : '';
    return `${f.file}${lineKey}:${f.title.toLowerCase().slice(0, 50)}`;
  }

  computeScores(findings: ReviewFinding[]): ReviewScores {
    const base = 100;
    const penalties: Record<Severity, number> = {
      critical: 25,
      high: 15,
      medium: 8,
      low: 3,
      info: 1,
    };

    let securityPenalty = 0;
    let maintainabilityPenalty = 0;
    let performancePenalty = 0;
    let readabilityPenalty = 0;

    for (const f of findings) {
      const p = penalties[f.severity];
      if (f.category === 'security') securityPenalty += p;
      else if (f.category === 'bug') maintainabilityPenalty += p * 0.8;
      else if (f.title.toLowerCase().includes('performance')) performancePenalty += p;
      else maintainabilityPenalty += p * 0.5;
      readabilityPenalty += p * 0.3;
    }

    const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));

    const security = clamp(base - securityPenalty);
    const maintainability = clamp(base - maintainabilityPenalty);
    const performance = clamp(base - performancePenalty);
    const readability = clamp(base - readabilityPenalty);
    const overall = clamp((security + maintainability + performance + readability) / 4);

    return { overall, security, maintainability, performance, readability };
  }

  buildSummary(findings: ReviewFinding[]): ReviewSummary {
    const counts = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
    for (const f of findings) counts[f.severity]++;

    const criticalIssues = findings.filter((f) => f.severity === 'critical' || f.severity === 'high');
    let summary = `Review completed with ${findings.length} finding(s).`;
    if (criticalIssues.length > 0) {
      summary += ` ${criticalIssues.length} critical/high severity issue(s) require immediate attention.`;
    } else if (findings.length === 0) {
      summary = 'No significant issues found. Code looks good!';
    } else {
      summary += ' No critical issues detected.';
    }

    return {
      totalFindings: findings.length,
      criticalCount: counts.critical,
      highCount: counts.high,
      mediumCount: counts.medium,
      lowCount: counts.low,
      infoCount: counts.info,
      summary,
    };
  }
}

export const findingAggregator = new FindingAggregator();
