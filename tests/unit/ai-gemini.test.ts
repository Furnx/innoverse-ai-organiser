import { afterEach, describe, expect, it, vi } from "vitest";
import { GEMINI_RESPONSE_SCHEMA } from "@/lib/ai/prompt";
import {
  DEFAULT_GEMINI_MODEL_ID,
  createGeminiClient,
  getGeminiModelId,
  type GeminiSdk,
} from "@/lib/ai/gemini";

function createFakeSdk(text: string | undefined) {
  const generateContent = vi.fn().mockResolvedValue({ text });
  const sdk = { models: { generateContent } } as unknown as GeminiSdk;
  return { sdk, generateContent };
}

describe("Gemini client", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("defaults to the pinned Flash Lite model when GEMINI_MODEL_ID is empty", () => {
    vi.stubEnv("GEMINI_MODEL_ID", "");

    expect(getGeminiModelId()).toBe(DEFAULT_GEMINI_MODEL_ID);
    expect(DEFAULT_GEMINI_MODEL_ID).toBe("gemini-3.5-flash-lite");
  });

  it("reads GEMINI_MODEL_ID when set", () => {
    vi.stubEnv("GEMINI_MODEL_ID", "  gemini-test-model  ");

    expect(getGeminiModelId()).toBe("gemini-test-model");
  });

  it("calls Gemini with the structured JSON config and returns its text", async () => {
    const { sdk, generateContent } = createFakeSdk('{"summary":"ok"}');
    const client = createGeminiClient({ sdk, modelId: "gemini-test-model" });

    const text = await client.generateJson({
      systemPrompt: "system prompt",
      userPrompt: "user prompt",
    });

    expect(text).toBe('{"summary":"ok"}');
    expect(generateContent).toHaveBeenCalledTimes(1);
    expect(generateContent).toHaveBeenCalledWith({
      model: "gemini-test-model",
      contents: "user prompt",
      config: {
        systemInstruction: "system prompt",
        responseMimeType: "application/json",
        responseSchema: GEMINI_RESPONSE_SCHEMA,
      },
    });
  });

  it("uses the model from GEMINI_MODEL_ID when no model option is passed", async () => {
    vi.stubEnv("GEMINI_MODEL_ID", "gemini-env-model");
    const { sdk, generateContent } = createFakeSdk("{}");
    const client = createGeminiClient({ sdk });

    await client.generateJson({
      systemPrompt: "system prompt",
      userPrompt: "user prompt",
    });

    expect(generateContent).toHaveBeenCalledWith(
      expect.objectContaining({ model: "gemini-env-model" }),
    );
  });

  it("returns an empty string when Gemini has no text", async () => {
    const { sdk } = createFakeSdk(undefined);
    const client = createGeminiClient({ sdk, modelId: "gemini-test-model" });

    await expect(
      client.generateJson({
        systemPrompt: "system prompt",
        userPrompt: "user prompt",
      }),
    ).resolves.toBe("");
  });

  it("fails clearly when no API key is configured", () => {
    expect(() => createGeminiClient({ apiKey: "   " })).toThrow(
      "GEMINI_API_KEY is not configured.",
    );
  });
});
