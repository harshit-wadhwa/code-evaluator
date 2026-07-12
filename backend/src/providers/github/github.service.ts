import { GitHubPRInfo } from '@code-reviewer/shared';
import { config } from '../../config';

export class GitHubService {
  private getHeaders(accessToken?: string): Record<string, string> {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github.v3+json',
      'User-Agent': 'code-reviewer-mvp',
    };
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }
    return headers;
  }

  getAuthUrl(): string {
    const params = new URLSearchParams({
      client_id: config.github.clientId,
      redirect_uri: config.github.callbackUrl,
      scope: 'repo read:user',
    });
    return `https://github.com/login/oauth/authorize?${params}`;
  }

  async exchangeCode(code: string): Promise<string> {
    const response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: config.github.clientId,
        client_secret: config.github.clientSecret,
        code,
        redirect_uri: config.github.callbackUrl,
      }),
    });
    const data = await response.json() as { access_token?: string; error?: string };
    if (!data.access_token) throw new Error(data.error || 'Failed to exchange OAuth code');
    return data.access_token;
  }

  async fetchPR(owner: string, repo: string, prNumber: number, accessToken?: string): Promise<GitHubPRInfo> {
    const headers = this.getHeaders(accessToken);
    const prRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${prNumber}`, { headers });
    if (!prRes.ok) throw new Error(`Failed to fetch PR: ${prRes.status} ${prRes.statusText}`);
    const pr = await prRes.json() as { title: string; body: string | null };

    const filesRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${prNumber}/files?per_page=100`, { headers });
    if (!filesRes.ok) throw new Error(`Failed to fetch PR files: ${filesRes.status}`);
    const files = await filesRes.json() as Array<{ filename: string; status: string; patch?: string }>;

    const changedFiles = await Promise.all(
      files
        .filter((f) => /\.(js|jsx|ts|tsx|mjs|cjs)$/.test(f.filename))
        .map(async (f) => {
          let content: string | undefined;
          if (f.status !== 'removed') {
            try {
              const contentRes = await fetch(
                `https://api.github.com/repos/${owner}/${repo}/contents/${f.filename}?ref=refs/pull/${prNumber}/head`,
                { headers }
              );
              if (contentRes.ok) {
                const contentData = await contentRes.json() as { content?: string; encoding?: string };
                if (contentData.content && contentData.encoding === 'base64') {
                  content = Buffer.from(contentData.content, 'base64').toString('utf-8');
                }
              }
            } catch {
              // fallback to patch only
            }
          }
          return { filename: f.filename, status: f.status, patch: f.patch, content };
        })
    );

    return {
      owner,
      repo,
      prNumber,
      title: pr.title,
      description: pr.body || '',
      changedFiles,
    };
  }
}

export const githubService = new GitHubService();
