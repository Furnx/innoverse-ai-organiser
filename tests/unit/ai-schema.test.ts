import { describe, expect, it } from "vitest";
import {
  noteDraftSchema,
  actionItemDraftSchema,
  AI_DRAFT_LIMITS,
} from "@/lib/ai/schema";

const validDraft = {
  extractedText: "Discuss database performance.",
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

describe("AI draft schema", () => {
  it("accepts a valid draft", () => {
    expect(noteDraftSchema.safeParse(validDraft).success).toBe(true);
  });

  it("accepts nullable fields and normalises blank strings to null", () => {
    const nullableDraft = {
      ...validDraft,
      extractedText: null,
      actionItems: [
        {
          ...validDraft.actionItems[0],
          owner: null,
          dueDate: null,
          priorityReason: null,
          projectTag: null,
        },
      ],
    };

    expect(noteDraftSchema.safeParse(nullableDraft).success).toBe(true);

    const blankFieldsDraft = {
      ...validDraft,
      extractedText: "   ",
      actionItems: [
        {
          ...validDraft.actionItems[0],
          owner: "   ",
          dueDate: "   ",
          priorityReason: "   ",
          projectTag: "   ",
        },
      ],
    };

    const result = noteDraftSchema.safeParse(blankFieldsDraft);

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.extractedText).toBeNull();
      expect(result.data.actionItems[0].owner).toBeNull();
      expect(result.data.actionItems[0].dueDate).toBeNull();
      expect(result.data.actionItems[0].priorityReason).toBeNull();
      expect(result.data.actionItems[0].projectTag).toBeNull();
    }
  });

  it("trims whitespace from text fields", () => {
    const untrimmedDraft = {
      ...validDraft,
      summary: "  Review database performance  ",
      actionItems: [
        {
          ...validDraft.actionItems[0],
          description: "  Investigate slow queries  ",
          owner: "  Nathi  ",
          priorityReason: "  Performance issue  ",
          projectTag: "  Database  ",
        },
      ],
    };

    const result = noteDraftSchema.safeParse(untrimmedDraft);

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.summary).toBe("Review database performance");
      expect(result.data.actionItems[0].description).toBe(
        "Investigate slow queries",
      );
      expect(result.data.actionItems[0].owner).toBe("Nathi");
      expect(result.data.actionItems[0].priorityReason).toBe(
        "Performance issue",
      );
      expect(result.data.actionItems[0].projectTag).toBe("Database");
    }
  });

  it("accepts empty action items", () => {
    const emptyActionItemsDraft = {
      ...validDraft,
      actionItems: [],
    };

    expect(noteDraftSchema.safeParse(emptyActionItemsDraft).success).toBe(true);
  });

  it("rejects blank descriptions", () => {
    const emptyDescription = {
      ...validDraft.actionItems[0],
      description: "",
    };

    const whitespaceDescription = {
      ...validDraft.actionItems[0],
      description: "   ",
    };

    expect(actionItemDraftSchema.safeParse(emptyDescription).success).toBe(
      false,
    );

    expect(
      actionItemDraftSchema.safeParse(whitespaceDescription).success,
    ).toBe(false);
  });

  it("rejects invalid types and missing required fields", () => {
    const invalidPriority = {
      ...validDraft.actionItems[0],
      priority: "urgent",
    };

    const invalidOwner = {
      ...validDraft.actionItems[0],
      owner: 123,
    };

    const invalidActionItemsType = {
      ...validDraft,
      actionItems: "Investigate slow queries",
    };

    const missingDescription = {
  owner: validDraft.actionItems[0].owner,
  dueDate: validDraft.actionItems[0].dueDate,
  priority: validDraft.actionItems[0].priority,
  priorityReason: validDraft.actionItems[0].priorityReason,
  projectTag: validDraft.actionItems[0].projectTag,
};

    expect(actionItemDraftSchema.safeParse(invalidPriority).success).toBe(
      false,
    );

    expect(actionItemDraftSchema.safeParse(invalidOwner).success).toBe(false);

    expect(noteDraftSchema.safeParse(invalidActionItemsType).success).toBe(
      false,
    );

    expect(
      actionItemDraftSchema.safeParse(missingDescription).success,
    ).toBe(false);
  });

  it("rejects impossible dates and accepts valid leap dates", () => {
    const invalidDates = [
      "2026-02-30",
      "2026-04-31",
      "2026-13-01",
      "next Friday",
      "2026-02-29",
    ];

    for (const dueDate of invalidDates) {
      const invalidDateDraft = {
        ...validDraft.actionItems[0],
        dueDate,
      };

      expect(actionItemDraftSchema.safeParse(invalidDateDraft).success).toBe(
        false,
      );
    }

    const validLeapDate = {
      ...validDraft.actionItems[0],
      dueDate: "2024-02-29",
    };

    expect(actionItemDraftSchema.safeParse(validLeapDate).success).toBe(true);
  });

  it("enforces field length and action item limits", () => {
    // Summary: 1,000 accepted, 1,001 rejected
    const validSummaryLength = {
      ...validDraft,
      summary: "a".repeat(AI_DRAFT_LIMITS.summaryMax),
    };

    const invalidSummaryLength = {
      ...validDraft,
      summary: "a".repeat(AI_DRAFT_LIMITS.summaryMax + 1),
    };

    expect(noteDraftSchema.safeParse(validSummaryLength).success).toBe(true);
    expect(noteDraftSchema.safeParse(invalidSummaryLength).success).toBe(false);

    // Description: 500 accepted, 501 rejected
    const validDescriptionLength = {
      ...validDraft.actionItems[0],
      description: "a".repeat(AI_DRAFT_LIMITS.descriptionMax),
    };

    const invalidDescriptionLength = {
      ...validDraft.actionItems[0],
      description: "a".repeat(AI_DRAFT_LIMITS.descriptionMax + 1),
    };

    expect(
      actionItemDraftSchema.safeParse(validDescriptionLength).success,
    ).toBe(true);

    expect(
      actionItemDraftSchema.safeParse(invalidDescriptionLength).success,
    ).toBe(false);

    // Nullable text: 100 accepted, 101 rejected
    const validOwnerLength = {
      ...validDraft.actionItems[0],
      owner: "a".repeat(AI_DRAFT_LIMITS.nullableTextMax),
    };

    const invalidOwnerLength = {
      ...validDraft.actionItems[0],
      owner: "a".repeat(AI_DRAFT_LIMITS.nullableTextMax + 1),
    };

    expect(actionItemDraftSchema.safeParse(validOwnerLength).success).toBe(
      true,
    );

    expect(actionItemDraftSchema.safeParse(invalidOwnerLength).success).toBe(
      false,
    );

    // Extracted text: 20,000 accepted, 20,001 rejected
    const validExtractedTextLength = {
      ...validDraft,
      extractedText: "a".repeat(AI_DRAFT_LIMITS.extractedTextMax),
    };

    const invalidExtractedTextLength = {
      ...validDraft,
      extractedText: "a".repeat(AI_DRAFT_LIMITS.extractedTextMax + 1),
    };

    expect(
      noteDraftSchema.safeParse(validExtractedTextLength).success,
    ).toBe(true);

    expect(
      noteDraftSchema.safeParse(invalidExtractedTextLength).success,
    ).toBe(false);

    // Action items: 20 accepted, 21 rejected
    const validActionItemsCount = {
      ...validDraft,
      actionItems: Array.from(
        { length: AI_DRAFT_LIMITS.actionItemsMax },
        () => validDraft.actionItems[0],
      ),
    };

    const invalidActionItemsCount = {
      ...validDraft,
      actionItems: Array.from(
        { length: AI_DRAFT_LIMITS.actionItemsMax + 1 },
        () => validDraft.actionItems[0],
      ),
    };

    expect(noteDraftSchema.safeParse(validActionItemsCount).success).toBe(
      true,
    );

    expect(noteDraftSchema.safeParse(invalidActionItemsCount).success).toBe(
      false,
    );
  });
});
