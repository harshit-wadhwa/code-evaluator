'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { reviewPaste, reviewFile, reviewZip } from '@/services/api';
import { LoadingSpinner } from '@/components/LoadingSpinner';

type Tab = 'paste' | 'file' | 'zip';

export default function UploadPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('paste');
  const [code, setCode] = useState('');
  const [filename, setFilename] = useState('example.ts');
  const [targetFile, setTargetFile] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let report;
      if (tab === 'paste') {
        if (!code.trim()) throw new Error('Please paste some code');
        report = await reviewPaste(code, filename);
      } else if (tab === 'file') {
        const input = document.getElementById('file-input') as HTMLInputElement;
        if (!input?.files?.[0]) throw new Error('Please select a file');
        report = await reviewFile(input.files[0]);
      } else {
        const input = document.getElementById('zip-input') as HTMLInputElement;
        if (!input?.files?.[0]) throw new Error('Please select a ZIP file');
        report = await reviewZip(input.files[0], targetFile || undefined);
      }
      sessionStorage.setItem(`report-${report.id}`, JSON.stringify(report));
      router.push(`/results/${report.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Review failed');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <LoadingSpinner message="Reviewing your code..." />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Upload Review</h1>
      <p className="text-gray-600 mb-6">Submit code for AI-powered review with static analysis.</p>

      <div className="flex gap-2 mb-6">
        {(['paste', 'file', 'zip'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === t ? 'bg-brand-600 text-white' : 'bg-white border text-gray-600 hover:bg-gray-50'
            }`}
          >
            {t === 'paste' ? 'Paste Code' : t === 'file' ? 'Single File' : 'Project ZIP'}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6">
        {tab === 'paste' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Filename</label>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm"
                placeholder="example.ts"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Code</label>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                rows={16}
                className="w-full border rounded-lg px-3 py-2 text-sm font-mono"
                placeholder="Paste your JavaScript or TypeScript code here..."
              />
            </div>
          </div>
        )}

        {tab === 'file' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Source File (.js, .ts, .jsx, .tsx)</label>
            <input id="file-input" type="file" accept=".js,.jsx,.ts,.tsx,.mjs,.cjs" className="w-full text-sm" />
          </div>
        )}

        {tab === 'zip' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Project ZIP</label>
              <input id="zip-input" type="file" accept=".zip" className="w-full text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Target File (optional)</label>
              <input
                type="text"
                value={targetFile}
                onChange={(e) => setTargetFile(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm"
                placeholder="src/index.ts"
              />
              <p className="text-xs text-gray-500 mt-1">Leave empty to review all code files (up to 5)</p>
            </div>
          </div>
        )}

        {error && <p className="text-red-600 text-sm mt-4">{error}</p>}

        <button
          type="submit"
          className="mt-6 px-6 py-2.5 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition-colors"
        >
          Start Review
        </button>
      </form>
    </div>
  );
}
