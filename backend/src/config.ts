import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const config = {
  port: parseInt(process.env.PORT || '4000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  llmProvider: process.env.LLM_PROVIDER || 'gemini',
  github: {
    clientId: process.env.GITHUB_CLIENT_ID || '',
    clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
    callbackUrl: process.env.GITHUB_CALLBACK_URL || 'http://localhost:4000/api/auth/github/callback',
  },
  sessionSecret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  context: {
    maxDepth: parseInt(process.env.MAX_CONTEXT_DEPTH || '3', 10),
    maxFiles: parseInt(process.env.MAX_CONTEXT_FILES || '20', 10),
    maxTokenBudget: parseInt(process.env.MAX_TOKEN_BUDGET || '50000', 10),
  },
  uploadsDir: path.resolve(__dirname, '../../uploads'),
  tempDir: path.resolve(__dirname, '../../temp'),
};
