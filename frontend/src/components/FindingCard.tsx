import type { ReviewFinding } from '@code-reviewer/shared';

const severityStyles: Record<string, string> = {
  critical: 'border-l-red-600 bg-red-50',
  high: 'border-l-orange-500 bg-orange-50',
  medium: 'border-l-yellow-500 bg-yellow-50',
  low: 'border-l-blue-500 bg-blue-50',
  info: 'border-l-gray-400 bg-gray-50',
};

const categoryLabels: Record<string, string> = {
  bug: 'Bug',
  security: 'Security',
  'code-quality': 'Code Quality',
  'static-analysis': 'Static Analysis',
};

export function FindingCard({ finding }: { finding: ReviewFinding }) {
  return (
    <div className={`border-l-4 rounded-r-lg p-4 mb-3 ${severityStyles[finding.severity] || severityStyles.info}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-white border">
          {finding.severity}
        </span>
        <span className="text-xs font-medium px-2 py-0.5 rounded bg-white border text-gray-600">
          {categoryLabels[finding.category] || finding.category}
        </span>
        <span className="text-xs text-gray-500">confidence: {finding.confidence}</span>
      </div>
      <h3 className="font-semibold text-gray-900">{finding.title}</h3>
      <p className="text-sm text-gray-500 mt-0.5">
        {finding.file}
        {finding.line ? `:${finding.line}` : ''}
      </p>
      <p className="text-sm text-gray-700 mt-2">{finding.description}</p>
      {finding.explanation && finding.explanation !== finding.description && (
        <p className="text-sm text-gray-600 mt-1 italic">{finding.explanation}</p>
      )}
      {finding.suggestedFix && (
        <div className="mt-2 p-2 bg-white rounded border text-sm">
          <span className="font-medium text-green-700">Suggested Fix: </span>
          {finding.suggestedFix}
        </div>
      )}
      {finding.codeSnippet && (
        <pre className="mt-2 p-3 bg-gray-900 text-gray-100 rounded text-xs overflow-x-auto">
          {finding.codeSnippet}
        </pre>
      )}
    </div>
  );
}

export function FindingsList({ findings, category }: { findings: ReviewFinding[]; category?: string }) {
  const filtered = category ? findings.filter((f) => f.category === category) : findings;
  if (filtered.length === 0) return <p className="text-gray-500 text-sm">No findings in this category.</p>;
  return (
    <div>
      {filtered.map((f) => (
        <FindingCard key={f.id} finding={f} />
      ))}
    </div>
  );
}
