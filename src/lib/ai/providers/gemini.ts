import { GoogleGenerativeAI } from "@google/generative-ai";
import type { AiProvider, AiCompletionRequest, AiCompletionResponse } from "../types";

const DEFAULT_MODEL = "gemini-2.0-flash";

export class GeminiProvider implements AiProvider {
  private client: GoogleGenerativeAI;

  constructor() {
    const apiKey = process.env.GOOGLE_AI_API_KEY;
    if (!apiKey) throw new Error("GOOGLE_AI_API_KEY is required for the Gemini provider");
    this.client = new GoogleGenerativeAI(apiKey);
  }

  async complete(request: AiCompletionRequest): Promise<AiCompletionResponse> {
    const model = request.model || process.env.AI_MODEL || DEFAULT_MODEL;

    const generativeModel = this.client.getGenerativeModel({
      model,
      systemInstruction: request.systemPrompt ?? undefined,
    });

    const contents = request.messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const result = await generativeModel.generateContent({
      contents,
      generationConfig: {
        maxOutputTokens: request.maxTokens ?? 1024,
      },
    });

    const text = result.response.text();

    return { text, model };
  }
}
