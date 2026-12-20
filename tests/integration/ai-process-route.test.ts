import { beforeEach, describe, expect, it, vi } from "vitest";
import { AI_DRAFT_LIMITS } from "@/lib/ai/schema";

const mocks = vi.hoisted(() => ({
  getSessionFromRequestHeaders: vi.fn(),
  enforceRateLimit: vi.fn(),
  createGeminiClient: vi.fn(),
  processNoteText: vi.fn(),
  createNoteForUser: vi.fn(),
  updateNoteForUser: vi.fn(),
}));

vi.mock("@/lib/session", () => ({
  getSessionFromRequestHeaders: mocks.getSessionFromRequestHeaders,
}));

vi.mock("@/lib/rate-limit-service", () => ({
  enforceRateLimit: mocks.enforceRateLimit,
}));

vi.mock("@/lib/ai/gemini", () => ({
  createGeminiClient: mocks.createGeminiClient,
}));

vi.mock("@/lib/ai/service", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/ai/service")>();
  return { ...actual, processNoteText: mocks.processNoteText };
});

vi.mock("@/lib/data/notes", () => ({
  createNoteForUser: mocks.createNoteForUser,
  updateNoteForUser: mocks.updateNoteForUser,
}));

const validDraft = {
  extractedText: null,
  summary: "Review database performance",
  actionItems: [
    {
      description: "Investigate slow queries",
      owner: "Nathi",
      dueDate: "2026-12-25",
      priority: "high",
      priorityReason: "Performance issue",
      projectTag: "Database",
    },
  ],
};

function createRequest(
  body: unknown,
  headers: Record<string, string> = {},
): Request {
  return new Request("http://localhost/api/ai/process", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": "203.0.113.10",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/ai/process", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionFromRequestHeaders.mockResolvedValue({
      user: { id: "user-123" },
    });
    mocks.enforceRateLimit.mockResolvedValue({
      allowed: true,
      retryAfterSeconds: 0,
    });
    mocks.createGeminiClient.mockReturnValue({
      generateJson: vi.fn(),
    });
    mocks.processNoteText.mockResolvedValue(validDraft);
  });

  it("returns a validated draft for a signed-in account and applies both rate limits", async () => {
    const { POST } = await import("@/app/api/ai/process/route");
    const response = await POST(
      createRequest({ text: "  Plan the launch with Sam tomorrow.  " }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ draft: validDraft });
    expect(mocks.enforceRateLimit).toHaveBeenNthCalledWith(1, {
      ruleName: "noteProcessAccount",
      identifier: "user-123",
    });
    expect(mocks.enforceRateLimit).toHaveBeenNthCalledWith(2, {
      ruleName: "aiGlobalDaily",
      identifier: "global",
    });
    expect(mocks.processNoteText).toHaveBeenCalledWith(
      "Plan the launch with Sam tomorrow.",
      { client: expect.objectContaining({ generateJson: expect.any(Function) }) },
    );
    expect(mocks.createNoteForUser).not.toHaveBeenCalled();
    expect(mocks.updateNoteForUser).not.toHaveBeenCalled();
  });

  it("uses the stricter demo IP limit when there is no session", async () => {
    mocks.getSessionFromRequestHeaders.mockResolvedValue(null);
    const { POST } = await import("@/app/api/ai/process/route");
    const response = await POST(
      createRequest(
        { text: "Plan the launch with Sam." },
        { "x-forwarded-for": "198.51.100.7" },
      ),
    );

    expect(response.status).toBe(200);
    expect(mocks.enforceRateLimit).toHaveBeenNthCalledWith(1, {
      ruleName: "noteProcessDemo",
      identifier: "198.51.100.7",
    });
    expect(mocks.enforceRateLimit).toHaveBeenNthCalledWith(2, {
      ruleName: "aiGlobalDaily",
      identifier: "global",
    });
    expect(mocks.processNoteText).toHaveBeenCalledTimes(1);
  });

  it.each([
    { name: "malformed JSON", body: "{" },
    { name: "a missing text field", body: {} },
    { name: "blank text", body: { text: "   " } },
    { name: "a non-string text field", body: { text: 123 } },
    { name: "an array body", body: ["text"] },
    {
      name: "text over the length limit",
      body: { text: "a".repeat(AI_DRAFT_LIMITS.extractedTextMax + 1) },
    },
  ])("returns 400 for $name without calling the model", async ({ body }) => {
    const { POST } = await import("@/app/api/ai/process/route");
    const response = await POST(createRequest(body));

    expect(response.status).toBe(400);
    expect(mocks.getSessionFromRequestHeaders).not.toHaveBeenCalled();
    expect(mocks.enforceRateLimit).not.toHaveBeenCalled();
    expect(mocks.processNoteText).not.toHaveBeenCalled();
  });

  it("returns 429 with Retry-After when the account or demo limit is reached", async () => {
    mocks.enforceRateLimit.mockResolvedValueOnce({
      allowed: false,
      retryAfterSeconds: 42,
    });
    const { POST } = await import("@/app/api/ai/process/route");
    const response = await POST(createRequest({ text: "Plan the launch." }));

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("42");
    expect(await response.json()).toEqual({
      error: "Too many requests. Try again later.",
    });
    expect(mocks.enforceRateLimit).toHaveBeenCalledTimes(1);
    expect(mocks.processNoteText).not.toHaveBeenCalled();
  });

  it("returns 429 with Retry-After when the global daily AI budget is reached", async () => {
    mocks.enforceRateLimit
      .mockResolvedValueOnce({ allowed: true, retryAfterSeconds: 0 })
      .mockResolvedValueOnce({ allowed: false, retryAfterSeconds: 12 });
    const { POST } = await import("@/app/api/ai/process/route");
    const response = await POST(createRequest({ text: "Plan the launch." }));

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("12");
    expect(mocks.enforceRateLimit).toHaveBeenCalledTimes(2);
    expect(mocks.processNoteText).not.toHaveBeenCalled();
  });

  it("returns 502 when AI output is still invalid after the repair retry", async () => {
    const { AiProcessingError } = await import("@/lib/ai/service");
    mocks.processNoteText.mockRejectedValue(
      new AiProcessingError("invalid_ai_output", "invalid response"),
    );
    const { POST } = await import("@/app/api/ai/process/route");
    const response = await POST(createRequest({ text: "Plan the launch." }));

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({
      error: "The AI could not produce a valid draft. Please try again.",
    });
    expect(mocks.createNoteForUser).not.toHaveBeenCalled();
    expect(mocks.updateNoteForUser).not.toHaveBeenCalled();
  });

  it("returns 503 when the provider is unavailable", async () => {
    const { AiProcessingError } = await import("@/lib/ai/service");
    mocks.processNoteText.mockRejectedValue(
      new AiProcessingError("provider_unavailable", "network down"),
    );
    const { POST } = await import("@/app/api/ai/process/route");
    const response = await POST(createRequest({ text: "Plan the launch." }));

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      error: "The AI service is unavailable. Please try again later.",
    });
  });

  it("returns 503 when the Gemini client cannot be created", async () => {
    mocks.createGeminiClient.mockImplementation(() => {
      throw new Error("GEMINI_API_KEY is not configured.");
    });
    const { POST } = await import("@/app/api/ai/process/route");
    const response = await POST(createRequest({ text: "Plan the launch." }));

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      error: "The AI service is unavailable. Please try again later.",
    });
    expect(mocks.processNoteText).not.toHaveBeenCalled();
  });
});
