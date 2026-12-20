import { NextResponse } from "next/server";
import { createGeminiClient, type GeminiClient } from "@/lib/ai/gemini";
import { AI_DRAFT_LIMITS } from "@/lib/ai/schema";
import { AiProcessingError, processNoteText } from "@/lib/ai/service";
import { enforceRateLimit } from "@/lib/rate-limit-service";
import { getClientIp } from "@/lib/request-ip";
import { getSessionFromRequestHeaders } from "@/lib/session";

type ParsedBody = { ok: true; text: string } | { ok: false; error: string };

async function parseRequestBody(request: Request): Promise<ParsedBody> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return {
      ok: false,
      error: "Provide a JSON body with a non-empty text field.",
    };
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {
      ok: false,
      error: "Provide a JSON body with a non-empty text field.",
    };
  }

  const text = (body as { text?: unknown }).text;

  if (typeof text !== "string") {
    return {
      ok: false,
      error: "Provide a JSON body with a non-empty text field.",
    };
  }

  const trimmed = text.trim();

  if (!trimmed) {
    return {
      ok: false,
      error: "Provide a JSON body with a non-empty text field.",
    };
  }

  if (trimmed.length > AI_DRAFT_LIMITS.extractedTextMax) {
    return { ok: false, error: "Note text is too long." };
  }

  return { ok: true, text: trimmed };
}

function errorResponse(
  status: number,
  error: string,
  headers?: HeadersInit,
): Response {
  return NextResponse.json({ error }, { status, headers });
}

function rateLimitResponse(retryAfterSeconds: number): Response {
  return errorResponse(429, "Too many requests. Try again later.", {
    "Retry-After": String(retryAfterSeconds),
  });
}

export async function POST(request: Request): Promise<Response> {
  const parsed = await parseRequestBody(request);

  if (!parsed.ok) {
    return errorResponse(400, parsed.error);
  }

  const session = await getSessionFromRequestHeaders(request.headers);
  const userId = session?.user?.id || null;
  const ruleName = userId ? "noteProcessAccount" : "noteProcessDemo";
  const identifier = userId ?? getClientIp(request.headers);

  const callerLimit = await enforceRateLimit({ ruleName, identifier });

  if (!callerLimit.allowed) {
    return rateLimitResponse(callerLimit.retryAfterSeconds);
  }

  const globalLimit = await enforceRateLimit({
    ruleName: "aiGlobalDaily",
    identifier: "global",
  });

  if (!globalLimit.allowed) {
    return rateLimitResponse(globalLimit.retryAfterSeconds);
  }

  let client: GeminiClient;

  try {
    client = createGeminiClient();
  } catch {
    return errorResponse(
      503,
      "The AI service is unavailable. Please try again later.",
    );
  }

  try {
    const draft = await processNoteText(parsed.text, { client });
    return NextResponse.json({ draft });
  } catch (error) {
    if (error instanceof AiProcessingError) {
      if (error.code === "invalid_ai_output") {
        return errorResponse(
          502,
          "The AI could not produce a valid draft. Please try again.",
        );
      }

      return errorResponse(
        503,
        "The AI service is unavailable. Please try again later.",
      );
    }

    throw error;
  }
}
