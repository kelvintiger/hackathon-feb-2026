import Anthropic from "@anthropic-ai/sdk";
import type { AiProvider, AiCompletionRequest, AiCompletionResponse } from "../types";

const DEFAULT_MODEL = "claude-sonnet-4-6";

export class AnthropicProvider implements AiProvider {
  private client: Anthropic;

  constructor() {
    this.client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }

  async complete(request: AiCompletionRequest): Promise<AiCompletionResponse> {
    const model = request.model || process.env.AI_MODEL || DEFAULT_MODEL;

    const message = await this.client.messages.create({
      model,
      max_tokens: request.maxTokens ?? 1024,
      system: request.systemPrompt ?? undefined,
      messages: request.messages.map((m) => ({ role: m.role, content: m.content })),
    });

    const block = message.content[0];
    const text = block.type === "text" ? block.text : "";

    return { text, model };
  }
}
