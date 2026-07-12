'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { reviewGitHubPr, getGitHubStatus, getGitHubAuthUrl, logoutGitHub } from '@/services/api';
import { LoadingSpinner } from '@/components/LoadingSpinner';

function GitHubReviewForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<'url' | 'manual'>('url');
  const [prUrl, setPrUrl] = useState('');
  const [owner, setOwner] = useState('');
  const [repo, setRepo] = useState('');
  const [prNumber, setPrNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [authStatus, setAuthStatus] = useState({ configured: false, authenticated: false });

  useEffect(() => {
    getGitHubStatus().then(setAuthStatus).catch(() => {});
    const auth = searchParams.get('auth');
    if (auth === 'success') getGitHubStatus().then(setAuthStatus);
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const report = mode === 'url'
        ? await reviewGitHubPr({ prUrl })
        : await reviewGitHubPr({ owner, repo, prNumber: parseInt(prNumber, 10) });
      sessionStorage.setItem(`report-${report.id}`, JSON.stringify(report));
      router.push(`/results/${report.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PR review failed');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <LoadingSpinner message="Fetching PR and reviewing changes..." />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">GitHub PR Review</h1>
      <p className="text-gray-600 mb-6">Review pull request changes with static analysis and AI agents.</p>

      {authStatus.configured && (
        <div className="mb-6 p-4 bg-white rounded-lg border flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">
              GitHub: {authStatus.authenticated ? (
                <span className="text-green-600">Connected</span>
              ) : (
                <span className="text-gray-500">Not connected</span>
              )}
            </p>
            <p className="text-xs text-gray-500">Required for private repositories</p>
          </div>
          {authStatus.authenticated ? (
            <button onClick={() => logoutGitHub().then(() => setAuthStatus({ ...authStatus, authenticated: false }))} className="text-sm text-red-600 hover:underline">
              Disconnect
            </button>
          ) : (
            <a href={getGitHubAuthUrl()} className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800">
              Connect GitHub
            </a>
          )}
        </div>
      )}

      <div className="flex gap-2 mb-6">
        <button onClick={() => setMode('url')} className={`px-4 py-2 rounded-lg text-sm font-medium ${mode === 'url' ? 'bg-brand-600 text-white' : 'bg-white border text-gray-600'}`}>
          PR URL
        </button>
        <button onClick={() => setMode('manual')} className={`px-4 py-2 rounded-lg text-sm font-medium ${mode === 'manual' ? 'bg-brand-600 text-white' : 'bg-white border text-gray-600'}`}>
          Repo + PR Number
        </button>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6">
        {mode === 'url' ? (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">GitHub PR URL</label>
            <input
              type="url"
              value={prUrl}
              onChange={(e) => setPrUrl(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm"
              placeholder="https://github.com/owner/repo/pull/123"
              required
            />
          </div>
        ) : (
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Owner</label>
              <input type="text" value={owner} onChange={(e) => setOwner(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Repository</label>
              <input type="text" value={repo} onChange={(e) => setRepo(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">PR Number</label>
              <input type="number" value={prNumber} onChange={(e) => setPrNumber(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm" required />
            </div>
          </div>
        )}

        {error && <p className="text-red-600 text-sm mt-4">{error}</p>}

        <button type="submit" className="mt-6 px-6 py-2.5 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700">
          Review PR
        </button>
      </form>
    </div>
  );
}

export default function GitHubPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <GitHubReviewForm />
    </Suspense>
  );
}
