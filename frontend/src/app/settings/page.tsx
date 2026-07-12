'use client';

import { useEffect, useState } from 'react';
import { getGitHubStatus } from '@/services/api';

export default function SettingsPage() {
  const [status, setStatus] = useState({ configured: false, authenticated: false });

  useEffect(() => {
    getGitHubStatus().then(setStatus).catch(() => {});
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Settings</h1>
      <p className="text-gray-600 mb-6">Configuration and integration status.</p>

      <div className="space-y-4">
        <div className="bg-white rounded-xl border p-6">
          <h2 className="font-semibold mb-3">GitHub Integration</h2>
          <div className="space-y-2 text-sm">
            <p>OAuth Configured: <span className={status.configured ? 'text-green-600' : 'text-red-600'}>{status.configured ? 'Yes' : 'No'}</span></p>
            <p>Authenticated: <span className={status.authenticated ? 'text-green-600' : 'text-gray-500'}>{status.authenticated ? 'Yes' : 'No'}</span></p>
          </div>
          {!status.configured && (
            <p className="text-xs text-gray-500 mt-3">
              Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in backend .env to enable OAuth for private repos.
            </p>
          )}
        </div>

        <div className="bg-white rounded-xl border p-6">
          <h2 className="font-semibold mb-3">AI Provider</h2>
          <p className="text-sm text-gray-600">Default provider: Google Gemini</p>
          <p className="text-xs text-gray-500 mt-2">
            Set GEMINI_API_KEY in the root .env file to enable AI multi-agent review.
            Without it, only static analysis results are returned.
          </p>
        </div>

        <div className="bg-white rounded-xl border p-6">
          <h2 className="font-semibold mb-3">Supported Languages</h2>
          <p className="text-sm text-gray-600">JavaScript, TypeScript (.js, .jsx, .ts, .tsx)</p>
        </div>
      </div>
    </div>
  );
}
