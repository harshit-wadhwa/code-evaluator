import { ReviewContext, AgentReviewResult } from '@code-reviewer/shared';
import { createLLMProvider } from '../providers/llm/gemini.provider';
import { contextBuilder } from '../context-builder/context-builder';
import { BugAgent } from '../agents/bug/bug.agent';
import { SecurityAgent } from '../agents/security/security.agent';
import { CodeQualityAgent } from '../agents/code-quality/code-quality.agent';

export class ReviewOrchestrator {
  private llm = createLLMProvider();
  private bugAgent = new BugAgent(this.llm);
  private securityAgent = new SecurityAgent(this.llm);
  private codeQualityAgent = new CodeQualityAgent(this.llm);

  async runReview(context: ReviewContext): Promise<AgentReviewResult[]> {
    const promptContext = contextBuilder.toPromptContext(context);

    const [bugResult, securityResult, qualityResult] = await Promise.all([
      this.bugAgent.review(promptContext),
      this.securityAgent.review(promptContext),
      this.codeQualityAgent.review(promptContext),
    ]);

    return [bugResult, securityResult, qualityResult];
  }
}

export const reviewOrchestrator = new ReviewOrchestrator();
