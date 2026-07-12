import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../../config';
import { LLMProvider, LLMMessage } from './llm.interface';

export class GeminiProvider implements LLMProvider {
  name = 'gemini';
  private client: GoogleGenerativeAI;

  constructor() {
    this.client = new GoogleGenerativeAI(config.geminiApiKey);
  }

  async complete(messages: LLMMessage[]): Promise<string> {
    const model = this.client.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const systemMsg = messages.find((m) => m.role === 'system')?.content || '';
    const userMsgs = messages.filter((m) => m.role !== 'system');
    const prompt = systemMsg
      ? `${systemMsg}\n\n${userMsgs.map((m) => m.content).join('\n\n')}`
      : userMsgs.map((m) => m.content).join('\n\n');

    const result = await model.generateContent(prompt);
    return result.response.text();
  }
}

export function createLLMProvider(): LLMProvider {
  if (config.llmProvider === 'gemini') {
    return new GeminiProvider();
  }
  return new GeminiProvider();
}
