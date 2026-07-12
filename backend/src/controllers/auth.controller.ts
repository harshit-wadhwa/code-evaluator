import { Request, Response } from 'express';
import { githubService } from '../providers/github/github.service';
import { config } from '../config';

export function githubAuth(req: Request, res: Response) {
  if (!config.github.clientId) {
    return res.status(503).json({ error: 'GitHub OAuth not configured' });
  }
  res.redirect(githubService.getAuthUrl());
}

export async function githubCallback(req: Request, res: Response) {
  try {
    const code = req.query.code as string;
    if (!code) return res.status(400).json({ error: 'Missing authorization code' });
    const token = await githubService.exchangeCode(code);
    if (req.session) {
      req.session.githubToken = token;
    }
    res.redirect(`${config.frontendUrl}/github?auth=success`);
  } catch (err) {
    res.redirect(`${config.frontendUrl}/github?auth=error`);
  }
}

export function githubStatus(req: Request, res: Response) {
  res.json({
    configured: !!config.github.clientId,
    authenticated: !!req.session?.githubToken,
  });
}

export function githubLogout(req: Request, res: Response) {
  if (req.session) {
    delete req.session.githubToken;
  }
  res.json({ success: true });
}
