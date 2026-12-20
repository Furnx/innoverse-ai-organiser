import { GoogleGenAI } from "@google/genai";
import { GEMINI_RESPONSE_SCHEMA } from "./prompt";

export const DEFAULT_GEMINI_MODEL_ID = "gemini-3.5-flash-lite";

export type GeminiPromptRequest = {
  systemPrompt: string;
  userPrompt: string;
};

export interface GeminiClient {
  generateJson(request: GeminiPromptRequest): Promise<string>;
}

export type GeminiSdk = Pick<GoogleGenAI, "models">;

export type CreateGeminiClientOptions = {
  apiKey?: string;
  modelId?: string;
  sdk?: GeminiSdk;
};

export function getGeminiModelId(): string {
  const configured = process.env.GEMINI_MODEL_ID?.trim();
  return configured || DEFAULT_GEMINI_MODEL_ID;
}

function createSdk(apiKey: string | undefined): GeminiSdk {
  const resolvedKey = (apiKey ?? process.env.GEMINI_API_KEY ?? "").trim();

  if (!resolvedKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  return new GoogleGenAI({ apiKey: resolvedKey });
}

export function createGeminiClient(
  options: CreateGeminiClientOptions = {},
): GeminiClient {
  const modelId = options.modelId ?? getGeminiModelId();
  const sdk = options.sdk ?? createSdk(options.apiKey);

  return {
    async generateJson({ systemPrompt, userPrompt }) {
      const response = await sdk.models.generateContent({
        model: modelId,
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: GEMINI_RESPONSE_SCHEMA,
        },
      });

      return response.text ?? "";
    },
  };
}
