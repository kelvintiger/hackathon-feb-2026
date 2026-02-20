export interface AiMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AiCompletionRequest {
  model?: string;
  messages: AiMessage[];
  systemPrompt?: string;
  maxTokens?: number;
}

export interface AiCompletionResponse {
  text: string;
  model: string;
}

export interface AiProvider {
  complete(request: AiCompletionRequest): Promise<AiCompletionResponse>;
}
