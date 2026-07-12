'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import type { ReviewReport } from '@code-reviewer/shared';
import { getReport } from '@/services/api';
import { ScoreCards } from '@/components/ScoreCards';
import { FindingsList } from '@/components/FindingCard';
import { LoadingSpinner } from '@/components/LoadingSpinner';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

type FilterCategory = 'all' | 'bug' | 'security' | 'code-quality' | 'static-analysis';

export default function ResultsPage() {
  const params = useParams();
  const id = params.id as string;
  const [report, setReport] = useState<ReviewReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<FilterCategory>('all');

  useEffect(() => {
    const cached = sessionStorage.getItem(`report-${id}`);
    if (cached) {
      setReport(JSON.parse(cached));
      setLoading(false);
      return;
    }
    getReport(id)
      .then(setReport)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner message="Loading report..." />;
  if (error || !report) return <p className="text-red-600">{error || 'Report not found'}</p>;

  const filters: { key: FilterCategory; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: report.findings.length },
    { key: 'bug', label: 'Bugs', count: report.findings.filter((f) => f.category === 'bug').length },
    { key: 'security', label: 'Security', count: report.findings.filter((f) => f.category === 'security').length },
    { key: 'code-quality', label: 'Code Quality', count: report.findings.filter((f) => f.category === 'code-quality').length },
    { key: 'static-analysis', label: 'Static Analysis', count: report.findings.filter((f) => f.category === 'static-analysis').length },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Review Results</h1>
          <p className="text-sm text-gray-500 mt-1">
            {report.inputType} | {report.language} | {new Date(report.createdAt).toLocaleString()}
          </p>
        </div>
        <div className="flex gap-2">
          <a href={`${API_URL}/reports/${id}/markdown`} target="_blank" rel="noopener" className="px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-50">
            Markdown
          </a>
          <a href={`${API_URL}/reports/${id}/html`} target="_blank" rel="noopener" className="px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-50">
            HTML
          </a>
        </div>
      </div>

      <ScoreCards scores={report.scores} />

      <div className="mt-8 bg-white rounded-xl border p-6">
        <h2 className="font-semibold mb-2">Summary</h2>
        <p className="text-gray-700">{report.summary.summary}</p>
        <p className="text-sm text-gray-500 mt-2">
          {report.summary.totalFindings} findings ({report.staticAnalysisCount} static, {report.aiAnalysisCount} AI)
        </p>
      </div>

      <div className="mt-8">
        <div className="flex gap-2 mb-4 flex-wrap">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filter === f.key ? 'bg-brand-600 text-white' : 'bg-white border text-gray-600 hover:bg-gray-50'
              }`}
            >
              {f.label} ({f.count})
            </button>
          ))}
        </div>
        <FindingsList findings={report.findings} category={filter === 'all' ? undefined : filter} />
      </div>
    </div>
  );
}
