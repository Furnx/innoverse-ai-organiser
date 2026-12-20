import type { GeminiClient } from "./gemini";
import { buildSystemPrompt, buildUserPrompt } from "./prompt";
import { noteDraftSchema, type NoteDraft } from "./schema";

export type AiProcessingErrorCode =
  | "invalid_ai_output"
  | "provider_unavailable";

export class AiProcessingError extends Error {
  readonly code: AiProcessingErrorCode;

  constructor(code: AiProcessingErrorCode, message: string) {
    super(message);
    this.name = "AiProcessingError";
    this.code = code;
  }
}

export type ProcessNoteOptions = {
  client: GeminiClient;
  referenceDate?: Date;
};

type ParseDraftResult =
  | { success: true; draft: NoteDraft }
  | { success: false; errors: string[] };

function parseDraft(rawText: string): ParseDraftResult {
  let parsedJson: unknown;

  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    return {
      success: false,
      errors: ["Response was not valid JSON."],
    };
  }

  const result = noteDraftSchema.safeParse(parsedJson);

  if (!result.success) {
    return {
      success: false,
      errors: result.error.issues.map((issue) => {
        const path = issue.path.length > 0 ? issue.path.join(".") : "(root)";
        return `${path}: ${issue.message}`;
      }),
    };
  }

  return { success: true, draft: result.data };
}

function buildRepairPrompt(
  noteText: string,
  previousResponse: string,
  errors: string[],
): string {
  return `${buildUserPrompt(noteText)}

Your previous response was invalid. Fix the errors below and return only JSON that matches the response schema. Do not add markdown fences or extra text.

Validation errors:
${errors.map((error) => `- ${error}`).join("\n")}

Previous response:
<previous_response>
${previousResponse}
</previous_response>`;
}

export async function processNoteText(
  noteText: string,
  options: ProcessNoteOptions,
): Promise<NoteDraft> {
  const systemPrompt = buildSystemPrompt(options.referenceDate ?? new Date());
  const userPrompt = buildUserPrompt(noteText);

  let rawResponse: string;

  try {
    rawResponse = await options.client.generateJson({
      systemPrompt,
      userPrompt,
    });
  } catch {
    throw new AiProcessingError(
      "provider_unavailable",
      "The AI provider could not be reached.",
    );
  }

  let parsed = parseDraft(rawResponse);

  if (parsed.success) {
    return parsed.draft;
  }

  const repairPrompt = buildRepairPrompt(
    noteText,
    rawResponse,
    parsed.errors,
  );
  let repairedResponse: string;

  try {
    repairedResponse = await options.client.generateJson({
      systemPrompt,
      userPrompt: repairPrompt,
    });
  } catch {
    throw new AiProcessingError(
      "provider_unavailable",
      "The AI provider could not be reached.",
    );
  }

  parsed = parseDraft(repairedResponse);

  if (parsed.success) {
    return parsed.draft;
  }

  throw new AiProcessingError(
    "invalid_ai_output",
    "The AI response was invalid after one repair retry.",
  );
}
