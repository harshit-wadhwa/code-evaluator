import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { config } from '../config';
import * as reviewController from '../controllers/review.controller';
import * as authController from '../controllers/auth.controller';

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, config.uploadsDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

const router = Router();

router.post('/review/paste', reviewController.reviewPaste);
router.post('/review/file', upload.single('file'), reviewController.reviewFile);
router.post('/review/zip', upload.single('file'), reviewController.reviewZip);
router.post('/review/github-pr', reviewController.reviewGitHubPr);
router.get('/reports/:id', reviewController.getReport);
router.get('/reports/:id/markdown', reviewController.getReportMarkdown);
router.get('/reports/:id/html', reviewController.getReportHtml);

router.get('/auth/github', authController.githubAuth);
router.get('/auth/github/callback', authController.githubCallback);
router.get('/auth/github/status', authController.githubStatus);
router.post('/auth/github/logout', authController.githubLogout);

router.get('/health', (_req, res) => res.json({ status: 'ok' }));

export default router;
