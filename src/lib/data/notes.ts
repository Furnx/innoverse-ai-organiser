import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { actionItems, notes } from "@/db/schema";

export type NoteSourceType = "text" | "image" | "audio";
export type ActionPriority = "high" | "medium" | "low";

export type ActionItemDraft = {
  description: string;
  owner: string | null;
  dueDate: string | null;
  priority: ActionPriority;
  priorityReason?: string | null;
  projectTag?: string | null;
};

export type NewNoteInput = {
  sourceType: NoteSourceType;
  rawText: string;
  summary: string;
  actionItems: ActionItemDraft[];
};

export async function listNotesForUser(userId: string) {
  return db
    .select()
    .from(notes)
    .where(eq(notes.userId, userId))
    .orderBy(desc(notes.createdAt));
}

export async function getNoteForUser(userId: string, noteId: string) {
  const [note] = await db
    .select()
    .from(notes)
    .where(and(eq(notes.id, noteId), eq(notes.userId, userId)))
    .limit(1);

  if (!note) {
    return null;
  }

  const items = await db
    .select()
    .from(actionItems)
    .where(
      and(eq(actionItems.noteId, note.id), eq(actionItems.userId, userId)),
    )
    .orderBy(desc(actionItems.createdAt));

  return { ...note, actionItems: items };
}

export async function createNoteForUser(
  userId: string,
  input: NewNoteInput,
) {
  return db.transaction(async (tx) => {
    const [note] = await tx
      .insert(notes)
      .values({
        userId,
        sourceType: input.sourceType,
        rawText: input.rawText,
        summary: input.summary,
      })
      .returning();

    if (!note) {
      throw new Error("Note was not created.");
    }

    const items =
      input.actionItems.length > 0
        ? await tx
            .insert(actionItems)
            .values(
              input.actionItems.map((item) => ({
                noteId: note.id,
                userId,
                description: item.description,
                owner: item.owner,
                dueDate: item.dueDate,
                priority: item.priority,
                priorityReason: item.priorityReason ?? null,
                projectTag: item.projectTag ?? null,
              })),
            )
            .returning()
        : [];

    return { ...note, actionItems: items };
  });
}

export async function updateNoteForUser(
  userId: string,
  noteId: string,
  patch: { rawText?: string; summary?: string },
) {
  if (patch.rawText === undefined && patch.summary === undefined) {
    return null;
  }

  const [updated] = await db
    .update(notes)
    .set({
      ...(patch.rawText !== undefined ? { rawText: patch.rawText } : {}),
      ...(patch.summary !== undefined ? { summary: patch.summary } : {}),
    })
    .where(and(eq(notes.id, noteId), eq(notes.userId, userId)))
    .returning();

  return updated ?? null;
}

export async function deleteNoteForUser(userId: string, noteId: string) {
  const deleted = await db
    .delete(notes)
    .where(and(eq(notes.id, noteId), eq(notes.userId, userId)))
    .returning({ id: notes.id });

  return deleted.length > 0;
}
