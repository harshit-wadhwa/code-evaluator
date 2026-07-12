import { Request, Response } from 'express';
import { reviewService } from '../services/review.service';

export async function reviewPaste(req: Request, res: Response) {
  try {
    const { code, filename, language } = req.body;
    if (!code) return res.status(400).json({ error: 'Code is required' });
    const report = await reviewService.reviewPaste(code, filename, language);
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Review failed' });
  }
}

export async function reviewFile(req: Request, res: Response) {
  try {
    if (!req.file) return res.status(400).json({ error: 'File is required' });
    const report = await reviewService.reviewFile(req.file.path, req.file.originalname);
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Review failed' });
  }
}

export async function reviewZip(req: Request, res: Response) {
  try {
    if (!req.file) return res.status(400).json({ error: 'ZIP file is required' });
    const targetFile = req.body.targetFile as string | undefined;
    const report = await reviewService.reviewZip(req.file.path, targetFile);
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Review failed' });
  }
}

export async function reviewGitHubPr(req: Request, res: Response) {
  try {
    const { owner, repo, prNumber, prUrl } = req.body;
    const accessToken = req.session?.githubToken as string | undefined;

    let report;
    if (prUrl) {
      report = await reviewService.reviewGitHubPrUrl(prUrl, accessToken);
    } else if (owner && repo && prNumber) {
      report = await reviewService.reviewGitHubPr(owner, repo, parseInt(prNumber, 10), accessToken);
    } else {
      return res.status(400).json({ error: 'Provide prUrl or owner/repo/prNumber' });
    }
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'PR review failed' });
  }
}

export async function getReport(req: Request, res: Response) {
  const report = reviewService.getReport(String(req.params.id));
  if (!report) return res.status(404).json({ error: 'Report not found' });
  res.json(report);
}

export async function getReportMarkdown(req: Request, res: Response) {
  const report = reviewService.getReport(String(req.params.id));
  if (!report) return res.status(404).json({ error: 'Report not found' });
  res.type('text/markdown').send(report.markdown || '');
}

export async function getReportHtml(req: Request, res: Response) {
  const report = reviewService.getReport(String(req.params.id));
  if (!report) return res.status(404).json({ error: 'Report not found' });
  res.type('text/html').send(report.html || '');
}
