import { z } from "zod";

export const ACTION_PRIORITIES = ["high", "medium", "low"] as const;

export const actionPrioritySchema = z.enum(ACTION_PRIORITIES);

export const AI_DRAFT_LIMITS = {
  extractedTextMax: 20_000,
  summaryMax: 1_000,
  actionItemsMax: 20,
  descriptionMax: 500,
  nullableTextMax: 100,
} as const;

const isoDatePattern = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isRealIsoDate(value: string): boolean {
  const match = isoDatePattern.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function nullableTrimmedText(maxLength: number) {
  return z.preprocess(
    (value) => {
      if (typeof value !== "string") {
        return value;
      }
      const trimmed = value.trim();
      return trimmed === "" ? null : trimmed;
    },
    z.string().max(maxLength).nullable(),
  );
}

function requiredTrimmedText(maxLength: number) {
  return z.string().trim().min(1).max(maxLength);
}

function nullableDueDate() {
  return z.preprocess(
    (value) => {
      if (typeof value !== "string") {
        return value;
      }
      const trimmed = value.trim();
      return trimmed === "" ? null : trimmed;
    },
    z
      .string()
      .refine(isRealIsoDate, {
        message: "Due date must be a real calendar date in YYYY-MM-DD format.",
      })
      .nullable(),
  );
}

export const actionItemDraftSchema = z.object({
  description: requiredTrimmedText(AI_DRAFT_LIMITS.descriptionMax),
  owner: nullableTrimmedText(AI_DRAFT_LIMITS.nullableTextMax),
  dueDate: nullableDueDate(),
  priority: actionPrioritySchema,
  priorityReason: nullableTrimmedText(AI_DRAFT_LIMITS.nullableTextMax),
  projectTag: nullableTrimmedText(AI_DRAFT_LIMITS.nullableTextMax),
});

export const noteDraftSchema = z.object({
  extractedText: nullableTrimmedText(AI_DRAFT_LIMITS.extractedTextMax),
  summary: requiredTrimmedText(AI_DRAFT_LIMITS.summaryMax),
  actionItems: z
    .array(actionItemDraftSchema)
    .max(AI_DRAFT_LIMITS.actionItemsMax),
});

export type ActionPriority = z.infer<typeof actionPrioritySchema>;
export type ActionItemDraft = z.infer<typeof actionItemDraftSchema>;
export type NoteDraft = z.infer<typeof noteDraftSchema>;
