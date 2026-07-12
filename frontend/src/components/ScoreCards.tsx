import type { ReviewScores } from '@code-reviewer/shared';

function scoreColor(score: number): string {
  if (score >= 80) return 'text-green-600';
  if (score >= 60) return 'text-yellow-600';
  return 'text-red-600';
}

function scoreBg(score: number): string {
  if (score >= 80) return 'bg-green-50 border-green-200';
  if (score >= 60) return 'bg-yellow-50 border-yellow-200';
  return 'bg-red-50 border-red-200';
}

export function ScoreCards({ scores }: { scores: ReviewScores }) {
  const items = [
    { label: 'Overall', value: scores.overall },
    { label: 'Security', value: scores.security },
    { label: 'Maintainability', value: scores.maintainability },
    { label: 'Performance', value: scores.performance },
    { label: 'Readability', value: scores.readability },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {items.map((item) => (
        <div key={item.label} className={`rounded-lg border p-4 text-center ${scoreBg(item.value)}`}>
          <div className={`text-3xl font-bold ${scoreColor(item.value)}`}>{item.value}</div>
          <div className="text-sm text-gray-600 mt-1">{item.label}</div>
        </div>
      ))}
    </div>
  );
}
