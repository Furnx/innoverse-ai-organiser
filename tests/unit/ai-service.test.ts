import { describe, expect, it, vi } from "vitest";
import type { GeminiClient, GeminiPromptRequest } from "@/lib/ai/gemini";
import { AiProcessingError, processNoteText } from "@/lib/ai/service";

const referenceDate = new Date("2026-12-20T12:00:00.000Z");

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

function createFakeClient(responses: Array<string | Error>) {
  const queue = [...responses];
  const generateJson = vi.fn(async (request: GeminiPromptRequest) => {
    void request;
    const next = queue.shift();

    if (next instanceof Error) {
      throw next;
    }

    if (next === undefined) {
      throw new Error("No queued response.");
    }

    return next;
  });

  return {
    client: { generateJson } as GeminiClient,
    generateJson,
  };
}

async function getProcessingError(
  promise: Promise<unknown>,
): Promise<AiProcessingError> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof AiProcessingError) {
      return error;
    }
    throw error;
  }

  throw new Error("Expected processNoteText to reject.");
}

describe("AI processing service", () => {
  it("returns a validated draft from a valid Gemini response", async () => {
    const { client, generateJson } = createFakeClient([
      JSON.stringify(validDraft),
    ]);
    const note = "Plan the launch with Sam.";

    const draft = await processNoteText(note, { client, referenceDate });

    expect(draft).toEqual(validDraft);
    expect(generateJson).toHaveBeenCalledTimes(1);

    const request = generateJson.mock.calls[0][0];
    expect(request.systemPrompt).toContain("Today's date is 2026-12-20.");
    expect(request.userPrompt).toContain(note);
    expect(request.userPrompt).toContain("<note>");
  });

  it("strips unknown fields from a valid response", async () => {
    const responseWithExtras = {
      ...validDraft,
      extra: "ignored",
      actionItems: [
        { ...validDraft.actionItems[0], extraItemField: "ignored" },
      ],
    };
    const { client } = createFakeClient([
      JSON.stringify(responseWithExtras),
    ]);

    const draft = await processNoteText("Plan the launch with Sam.", {
      client,
      referenceDate,
    });

    expect(draft).toEqual(validDraft);
  });

  it.each([
    {
      name: "malformed JSON",
      response: "not valid json",
      expectedError: "Response was not valid JSON.",
    },
    {
      name: "JSON wrapped in markdown fences",
      response: `\`\`\`json\n${JSON.stringify(validDraft)}\n\`\`\``,
      expectedError: "Response was not valid JSON.",
    },
    {
      name: "an impossible calendar date",
      response: JSON.stringify({
        ...validDraft,
        actionItems: [
          { ...validDraft.actionItems[0], dueDate: "2026-02-30" },
        ],
      }),
      expectedError: "actionItems.0.dueDate",
    },
    {
      name: "a blank description",
      response: JSON.stringify({
        ...validDraft,
        actionItems: [
          { ...validDraft.actionItems[0], description: "   " },
        ],
      }),
      expectedError: "actionItems.0.description",
    },
    {
      name: "a missing summary",
      response: JSON.stringify({
        extractedText: null,
        actionItems: [],
      }),
      expectedError: "summary",
    },
  ])(
    "retries once with a repair prompt after $name",
    async ({ response, expectedError }) => {
      const note = "Plan the launch with Sam.";
      const { client, generateJson } = createFakeClient([
        response,
        JSON.stringify(validDraft),
      ]);

      const draft = await processNoteText(note, { client, referenceDate });

      expect(draft).toEqual(validDraft);
      expect(generateJson).toHaveBeenCalledTimes(2);

      const firstRequest = generateJson.mock.calls[0][0];
      const repairRequest = generateJson.mock.calls[1][0];
      expect(repairRequest.systemPrompt).toBe(firstRequest.systemPrompt);
      expect(repairRequest.userPrompt).toContain(note);
      expect(repairRequest.userPrompt).toContain("Validation errors:");
      expect(repairRequest.userPrompt).toContain(expectedError);
      expect(repairRequest.userPrompt).toContain("<previous_response>");
      expect(repairRequest.userPrompt).toContain(response);
    },
  );

  it("rejects with invalid_ai_output when the repair retry is still invalid", async () => {
    const { client, generateJson } = createFakeClient([
      "not valid json",
      JSON.stringify({ extractedText: null, actionItems: [] }),
    ]);

    const error = await getProcessingError(
      processNoteText("Plan the launch with Sam.", {
        client,
        referenceDate,
      }),
    );

    expect(generateJson).toHaveBeenCalledTimes(2);
    expect(error.code).toBe("invalid_ai_output");
    expect(error.message).toBe(
      "The AI response was invalid after one repair retry.",
    );
  });

  it("rejects with provider_unavailable when the provider call fails", async () => {
    const { client, generateJson } = createFakeClient([
      new Error("network down"),
    ]);

    const error = await getProcessingError(
      processNoteText("Plan the launch with Sam.", {
        client,
        referenceDate,
      }),
    );

    expect(generateJson).toHaveBeenCalledTimes(1);
    expect(error.code).toBe("provider_unavailable");
    expect(error.message).toBe("The AI provider could not be reached.");
  });

  it("rejects with provider_unavailable when the repair retry call fails", async () => {
    const { client, generateJson } = createFakeClient([
      "not valid json",
      new Error("quota exceeded"),
    ]);

    const error = await getProcessingError(
      processNoteText("Plan the launch with Sam.", {
        client,
        referenceDate,
      }),
    );

    expect(generateJson).toHaveBeenCalledTimes(2);
    expect(error.code).toBe("provider_unavailable");
    expect(error.message).toBe("The AI provider could not be reached.");
  });
});
