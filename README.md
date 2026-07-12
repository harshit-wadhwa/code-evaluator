# AI Code Evaluator & PR Reviewer

An AI-powered code review MVP that combines **deterministic static analysis** (ESLint, TypeScript Compiler, Semgrep) with **multi-agent AI review** (Bug, Security, Code Quality) to produce actionable review reports.

## Features

| Input Type | Description |
|------------|-------------|
| Paste Code | Paste JS/TS snippets for instant review |
| Single File | Upload `.js`, `.jsx`, `.ts`, `.tsx` files |
| Project ZIP | Upload a ZIP; auto-discovers related dependencies |
| GitHub PR | Review via PR URL or owner/repo/PR number |

### Review Pipeline

```
Input → Language Detection → Static Analysis → Context Builder → AI Agents (parallel) → Aggregator → Report
```

### AI Agents

- **Bug Agent** — logic errors, runtime risks, async issues, edge cases
- **Security Agent** — injection, XSS, secrets, auth issues
- **Code Quality Agent** — maintainability, SOLID, naming, performance

### Reports Include

- Overall, Security, Maintainability, Performance, Readability scores
- Grouped findings with severity, confidence, line numbers, suggested fixes
- Markdown and HTML export

---

## Prerequisites

- **Node.js** 18+ (recommended 20+)
- **npm** 9+
- **Google Gemini API key** (for AI review) — [Get one here](https://aistudio.google.com/apikey)
- **GitHub OAuth App** (optional, for private PR review)

---

## Quick Start

### 1. Clone and install

```bash
git clone <your-repo-url>
cd code-reviewer
npm install
```

### 2. Configure environment

Copy the example env file and fill in your keys:

```bash
cp .env.example .env
```

Edit `.env`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
SESSION_SECRET=some_random_secret_string

# Optional — for private GitHub PRs
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_CALLBACK_URL=http://localhost:4000/api/auth/github/callback
```

Copy frontend env:

```bash
cp frontend/.env.local.example frontend/.env.local
```

### 3. Build shared types

```bash
npm run build -w shared
```

### 4. Run the app

**Development (both frontend + backend):**

```bash
npm run dev
```

Or run separately:

```bash
# Terminal 1 — Backend (port 4000)
npm run dev -w backend

# Terminal 2 — Frontend (port 3000)
npm run dev -w frontend
```

### 5. Open the app

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:4000/api/health

---

## Usage

### Paste / Upload Review

1. Go to **Upload Review** (`/upload`)
2. Choose **Paste Code**, **Single File**, or **Project ZIP**
3. Click **Start Review**
4. View results with scores, grouped findings, and export options

### GitHub PR Review

1. Go to **GitHub Review** (`/github`)
2. For **private repos**, click **Connect GitHub** first
3. Enter a PR URL (e.g. `https://github.com/owner/repo/pull/123`) or owner/repo/PR number
4. Click **Review PR**

### Public PRs

Public PRs work without GitHub OAuth — only the PR URL is needed.

---

## GitHub OAuth Setup (Optional)

1. Go to GitHub → **Settings** → **Developer settings** → **OAuth Apps** → **New OAuth App**
2. Set:
   - **Homepage URL:** `http://localhost:3000`
   - **Authorization callback URL:** `http://localhost:4000/api/auth/github/callback`
3. Copy Client ID and Client Secret into `.env`

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/review/paste` | Review pasted code |
| `POST` | `/api/review/file` | Review uploaded file (multipart) |
| `POST` | `/api/review/zip` | Review uploaded ZIP (multipart) |
| `POST` | `/api/review/github-pr` | Review GitHub PR |
| `GET` | `/api/reports/:id` | Get review report (JSON) |
| `GET` | `/api/reports/:id/markdown` | Get Markdown report |
| `GET` | `/api/reports/:id/html` | Get HTML report |
| `GET` | `/api/auth/github` | Start GitHub OAuth |
| `GET` | `/api/auth/github/status` | Check auth status |
| `GET` | `/api/health` | Health check |

### Example: Paste Review

```bash
curl -X POST http://localhost:4000/api/review/paste \
  -H "Content-Type: application/json" \
  -d '{"code":"function add(a,b){ return a+b; }","filename":"test.ts"}'
```

---

## Project Structure

```
code-reviewer/
├── shared/                  # Shared TypeScript types
├── backend/
│   └── src/
│       ├── agents/          # Bug, Security, Code Quality agents
│       ├── aggregator/      # Finding merge & scoring
│       ├── context-builder/ # Dependency-aware context
│       ├── controllers/     # HTTP handlers
│       ├── orchestrator/    # Parallel agent execution
│       ├── providers/
│       │   ├── github/      # GitHub API + OAuth
│       │   ├── llm/         # Gemini provider abstraction
│       │   ├── parser/      # ts-morph AST parsing
│       │   └── static-analysis/  # ESLint, TSC, Semgrep
│       └── services/        # Review, report, input services
├── frontend/
│   └── src/
│       ├── app/             # Next.js pages
│       ├── components/      # UI components
│       └── services/        # API client
└── execution-plan.md        # Full architecture plan
```

---

## Supported Languages

- JavaScript (`.js`, `.jsx`, `.mjs`, `.cjs`)
- TypeScript (`.ts`, `.tsx`)

---

## Production Build

```bash
npm run build
npm run start -w backend
npm run start -w frontend
```

---

## Notes

- **Without `GEMINI_API_KEY`:** Static analysis still runs; AI agents are skipped with an info message.
- **Semgrep:** Runs if available via `npx`; gracefully skips if not installed.
- **Reports** are stored in-memory (MVP); they are lost on server restart.
- **PostgreSQL/Redis** from the execution plan are not included in this MVP — designed for easy addition later.

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| AI review skipped | Set `GEMINI_API_KEY` in root `.env` |
| Private PR fails | Connect GitHub OAuth on `/github` page |
| ESLint/Semgrep skipped | Ensure `npx` works; check backend logs |
| CORS errors | Verify `FRONTEND_URL` in `.env` matches frontend URL |
| Port in use | Change `PORT` in `.env` (backend) or run frontend on another port |

---

## License

MIT
