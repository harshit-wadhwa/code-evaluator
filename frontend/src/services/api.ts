import type { ReviewReport } from '@code-reviewer/shared';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export async function reviewPaste(code: string, filename?: string, language?: string): Promise<ReviewReport> {
  return request('/review/paste', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, filename, language }),
  });
}

export async function reviewFile(file: File): Promise<ReviewReport> {
  const form = new FormData();
  form.append('file', file);
  return request('/review/file', { method: 'POST', body: form });
}

export async function reviewZip(file: File, targetFile?: string): Promise<ReviewReport> {
  const form = new FormData();
  form.append('file', file);
  if (targetFile) form.append('targetFile', targetFile);
  return request('/review/zip', { method: 'POST', body: form });
}

export async function reviewGitHubPr(data: {
  prUrl?: string;
  owner?: string;
  repo?: string;
  prNumber?: number;
}): Promise<ReviewReport> {
  return request('/review/github-pr', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export async function getReport(id: string): Promise<ReviewReport> {
  return request(`/reports/${id}`);
}

export async function getGitHubStatus(): Promise<{ configured: boolean; authenticated: boolean }> {
  return request('/auth/github/status');
}

export function getGitHubAuthUrl(): string {
  return `${API_URL}/auth/github`;
}

export async function logoutGitHub(): Promise<void> {
  await request('/auth/github/logout', { method: 'POST' });
}
