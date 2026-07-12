import express from 'express';
import cors from 'cors';
import session from 'express-session';
import fs from 'fs';
import { config } from './config';
import routes from './routes';

declare module 'express-session' {
  interface SessionData {
    githubToken?: string;
  }
}

fs.mkdirSync(config.uploadsDir, { recursive: true });
fs.mkdirSync(config.tempDir, { recursive: true });

const app = express();

app.use(cors({ origin: config.frontendUrl, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(
  session({
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: config.nodeEnv === 'production', maxAge: 24 * 60 * 60 * 1000 },
  })
);

app.use('/api', routes);

app.listen(config.port, () => {
  console.log(`Backend running on http://localhost:${config.port}`);
});
