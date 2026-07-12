import fs from 'fs';
import path from 'path';
import AdmZip from 'adm-zip';
import { ReviewInputType, SourceFile } from '@code-reviewer/shared';
import { detectLanguage, parseGitHubPrUrl } from '../utils/helpers';

const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'coverage', '__pycache__']);
const CODE_EXTENSIONS = new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs']);

export interface ParsedInput {
  type: ReviewInputType;
  primaryFiles: SourceFile[];
  projectRoot?: string;
  githubInfo?: { owner: string; repo: string; prNumber: number };
}

export class InputService {
  parsePaste(code: string, filename?: string, language?: string): ParsedInput {
    const name = filename || 'pasted-code.ts';
    const lang = language || detectLanguage(name, code);
    return {
      type: 'paste',
      primaryFiles: [{ path: name, content: code, language: lang }],
    };
  }

  parseFile(filePath: string, originalName: string): ParsedInput {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lang = detectLanguage(originalName, content);
    return {
      type: 'file',
      primaryFiles: [{ path: originalName, content, language: lang }],
    };
  }

  parseZip(zipPath: string, targetFile?: string): ParsedInput {
    const zip = new AdmZip(zipPath);
    const extractDir = zipPath.replace('.zip', '-extracted');
    zip.extractAllTo(extractDir, true);

    const allFiles = this.walkDirectory(extractDir);
    const codeFiles = allFiles.filter((f) => CODE_EXTENSIONS.has(path.extname(f).toLowerCase()));

    let primary: SourceFile[];
    if (targetFile) {
      const match = codeFiles.find((f) => f.endsWith(targetFile) || f.includes(targetFile));
      if (!match) throw new Error(`Target file "${targetFile}" not found in ZIP`);
      primary = [{ path: path.relative(extractDir, match), content: fs.readFileSync(match, 'utf-8'), language: detectLanguage(match) }];
    } else if (codeFiles.length === 1) {
      primary = [{ path: path.relative(extractDir, codeFiles[0]), content: fs.readFileSync(codeFiles[0], 'utf-8'), language: detectLanguage(codeFiles[0]) }];
    } else {
      primary = codeFiles.slice(0, 5).map((f) => ({
        path: path.relative(extractDir, f),
        content: fs.readFileSync(f, 'utf-8'),
        language: detectLanguage(f),
      }));
    }

    return { type: 'zip', primaryFiles: primary, projectRoot: extractDir };
  }

  parseGitHubPr(owner: string, repo: string, prNumber: number): ParsedInput {
    return {
      type: 'github-pr',
      primaryFiles: [],
      githubInfo: { owner, repo, prNumber },
    };
  }

  parseGitHubPrUrl(url: string): ParsedInput {
    const parsed = parseGitHubPrUrl(url);
    if (!parsed) throw new Error('Invalid GitHub PR URL');
    return this.parseGitHubPr(parsed.owner, parsed.repo, parsed.prNumber);
  }

  getAllProjectFiles(projectRoot: string): SourceFile[] {
    const files = this.walkDirectory(projectRoot);
    return files
      .filter((f) => CODE_EXTENSIONS.has(path.extname(f).toLowerCase()))
      .map((f) => ({
        path: path.relative(projectRoot, f).replace(/\\/g, '/'),
        content: fs.readFileSync(f, 'utf-8'),
        language: detectLanguage(f),
      }));
  }

  private walkDirectory(dir: string): string[] {
    const results: string[] = [];
    if (!fs.existsSync(dir)) return results;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!IGNORED_DIRS.has(entry.name)) {
          results.push(...this.walkDirectory(fullPath));
        }
      } else {
        results.push(fullPath);
      }
    }
    return results;
  }
}

export const inputService = new InputService();
