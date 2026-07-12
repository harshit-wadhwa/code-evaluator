import { ReviewFinding, AgentReviewResult } from '@code-reviewer/shared';
import { LLMProvider } from '../../providers/llm/llm.interface';
import { CODE_QUALITY_AGENT_SYSTEM, buildAgentPrompt } from '../prompts';
import { createFinding, normalizeSeverity, confidenceFromString } from '../../utils/helpers';

export class CodeQualityAgent {
  constructor(private llm: LLMProvider) {}

  async review(context: string): Promise<AgentReviewResult> {
    const response = await this.llm.complete([
      { role: 'system', content: CODE_QUALITY_AGENT_SYSTEM },
      { role: 'user', content: buildAgentPrompt(context) },
    ]);
    return { agent: 'code-quality', findings: this.parseFindings(response) };
  }

  private parseFindings(response: string): ReviewFinding[] {
    try {
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (!jsonMatch) return [];
      const parsed = JSON.parse(jsonMatch[0]) as Array<Record<string, unknown>>;
      return parsed.map((item) =>
        createFinding({
          category: 'code-quality',
          severity: normalizeSeverity(String(item.severity || 'medium')),
          confidence: confidenceFromString(String(item.confidence || 'medium')),
          file: String(item.file || 'unknown'),
          line: typeof item.line === 'number' ? item.line : undefined,
          title: String(item.title || 'Untitled'),
          description: String(item.description || ''),
          explanation: String(item.explanation || item.description || ''),
          suggestedFix: item.suggestedFix ? String(item.suggestedFix) : undefined,
          codeSnippet: item.codeSnippet ? String(item.codeSnippet) : undefined,
          source: 'code-quality-agent',
        })
      );
    } catch {
      return [];
    }
  }
}
