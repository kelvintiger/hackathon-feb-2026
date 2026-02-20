import type { AiProvider } from "./types";
import { AnthropicProvider } from "./providers/anthropic";
import { OpenAiProvider } from "./providers/openai";
import { GeminiProvider } from "./providers/gemini";

let cachedProvider: AiProvider | null = null;

export function getProvider(): AiProvider {
  if (cachedProvider) return cachedProvider;

  const providerName = (process.env.AI_PROVIDER ?? "anthropic").toLowerCase();

  switch (providerName) {
    case "anthropic":
      cachedProvider = new AnthropicProvider();
      break;
    case "openai":
      cachedProvider = new OpenAiProvider();
      break;
    case "gemini":
      cachedProvider = new GeminiProvider();
      break;
    default:
      throw new Error(`Unknown AI_PROVIDER: "${providerName}". Supported: anthropic, openai, gemini`);
  }

  return cachedProvider;
}

export function hasAiProvider(): boolean {
  const provider = (process.env.AI_PROVIDER ?? "anthropic").toLowerCase();
  switch (provider) {
    case "anthropic":
      return !!process.env.ANTHROPIC_API_KEY;
    case "openai":
      return !!process.env.OPENAI_API_KEY;
    case "gemini":
      return !!process.env.GOOGLE_AI_API_KEY;
    default:
      return false;
  }
}

export type { AiProvider, AiCompletionRequest, AiCompletionResponse, AiMessage } from "./types";
