import { ReviewFinding, AgentReviewResult } from '@code-reviewer/shared';
import { LLMProvider } from '../../providers/llm/llm.interface';
import { BUG_AGENT_SYSTEM, buildAgentPrompt } from '../prompts';
import { createFinding, normalizeSeverity, confidenceFromString, categoryFromAgent } from '../../utils/helpers';

export class BugAgent {
  constructor(private llm: LLMProvider) {}

  async review(context: string): Promise<AgentReviewResult> {
    const response = await this.llm.complete([
      { role: 'system', content: BUG_AGENT_SYSTEM },
      { role: 'user', content: buildAgentPrompt(context) },
    ]);
    return { agent: 'bug', findings: this.parseFindings(response, 'bug') };
  }

  private parseFindings(response: string, agent: 'bug' | 'security' | 'code-quality'): ReviewFinding[] {
    try {
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (!jsonMatch) return [];
      const parsed = JSON.parse(jsonMatch[0]) as Array<Record<string, unknown>>;
      return parsed.map((item) =>
        createFinding({
          category: categoryFromAgent(agent),
          severity: normalizeSeverity(String(item.severity || 'medium')),
          confidence: confidenceFromString(String(item.confidence || 'medium')),
          file: String(item.file || 'unknown'),
          line: typeof item.line === 'number' ? item.line : undefined,
          title: String(item.title || 'Untitled'),
          description: String(item.description || ''),
          explanation: String(item.explanation || item.description || ''),
          suggestedFix: item.suggestedFix ? String(item.suggestedFix) : undefined,
          codeSnippet: item.codeSnippet ? String(item.codeSnippet) : undefined,
          source: `${agent}-agent` as ReviewFinding['source'],
        })
      );
    } catch {
      return [];
    }
  }
}
