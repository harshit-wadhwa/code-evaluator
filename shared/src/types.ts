export type ReviewInputType = 'paste' | 'file' | 'zip' | 'github-pr';

export type FindingCategory = 'bug' | 'security' | 'code-quality' | 'static-analysis';

export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';

export type Confidence = 'high' | 'medium' | 'low';

export interface ReviewFinding {
  id: string;
  category: FindingCategory;
  severity: Severity;
  confidence: Confidence;
  file: string;
  line?: number;
  endLine?: number;
  title: string;
  description: string;
  explanation: string;
  suggestedFix?: string;
  codeSnippet?: string;
  source: 'static-analysis' | 'bug-agent' | 'security-agent' | 'code-quality-agent';
}

export interface ReviewScores {
  overall: number;
  security: number;
  maintainability: number;
  performance: number;
  readability: number;
}

export interface ReviewSummary {
  totalFindings: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  infoCount: number;
  summary: string;
}

export interface ReviewReport {
  id: string;
  inputType: ReviewInputType;
  createdAt: string;
  language: string;
  scores: ReviewScores;
  summary: ReviewSummary;
  findings: ReviewFinding[];
  markdown?: string;
  html?: string;
  staticAnalysisCount: number;
  aiAnalysisCount: number;
}

export interface ReviewRequest {
  type: ReviewInputType;
  code?: string;
  filename?: string;
  language?: string;
  githubPrUrl?: string;
  owner?: string;
  repo?: string;
  prNumber?: number;
}

export interface SourceFile {
  path: string;
  content: string;
  language: string;
  isChanged?: boolean;
}

export interface ReviewContext {
  primaryFiles: SourceFile[];
  relatedFiles: SourceFile[];
  staticFindings: ReviewFinding[];
  metadata: {
    inputType: ReviewInputType;
    language: string;
    totalFiles: number;
    prTitle?: string;
    prDescription?: string;
  };
}

export interface StaticAnalysisResult {
  tool: 'eslint' | 'typescript' | 'semgrep';
  findings: ReviewFinding[];
}

export interface AgentReviewResult {
  agent: 'bug' | 'security' | 'code-quality';
  findings: ReviewFinding[];
}

export interface GitHubPRInfo {
  owner: string;
  repo: string;
  prNumber: number;
  title: string;
  description: string;
  changedFiles: Array<{
    filename: string;
    status: string;
    patch?: string;
    content?: string;
  }>;
}
