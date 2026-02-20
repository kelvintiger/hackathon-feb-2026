import OpenAI from "openai";
import type { AiProvider, AiCompletionRequest, AiCompletionResponse } from "../types";

const DEFAULT_MODEL = "gpt-4.1-2025-04-14";

export class OpenAiProvider implements AiProvider {
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  async complete(request: AiCompletionRequest): Promise<AiCompletionResponse> {
    const model = request.model || process.env.AI_MODEL || DEFAULT_MODEL;

    const messages: OpenAI.ChatCompletionMessageParam[] = [];

    if (request.systemPrompt) {
      messages.push({ role: "system", content: request.systemPrompt });
    }

    for (const m of request.messages) {
      messages.push({ role: m.role, content: m.content });
    }

    const response = await this.client.chat.completions.create({
      model,
      max_tokens: request.maxTokens ?? 1024,
      messages,
    });

    const text = response.choices[0]?.message?.content ?? "";

    return { text, model };
  }
}
