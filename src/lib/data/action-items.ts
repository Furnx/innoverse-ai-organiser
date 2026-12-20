import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { actionItems } from "@/db/schema";
import type { ActionPriority } from "./notes";

export type ActionItemFilters = {
  done?: boolean;
  priority?: ActionPriority;
  projectTag?: string;
  noteId?: string;
};

export type ActionItemPatch = {
  description?: string;
  owner?: string | null;
  dueDate?: string | null;
  priority?: ActionPriority;
  priorityReason?: string | null;
  projectTag?: string | null;
  done?: boolean;
};

export async function listActionItemsForUser(
  userId: string,
  filters: ActionItemFilters = {},
) {
  const conditions = [eq(actionItems.userId, userId)];

  if (filters.done !== undefined) {
    conditions.push(eq(actionItems.done, filters.done));
  }
  if (filters.priority !== undefined) {
    conditions.push(eq(actionItems.priority, filters.priority));
  }
  if (filters.projectTag !== undefined) {
    conditions.push(eq(actionItems.projectTag, filters.projectTag));
  }
  if (filters.noteId !== undefined) {
    conditions.push(eq(actionItems.noteId, filters.noteId));
  }

  return db
    .select()
    .from(actionItems)
    .where(and(...conditions))
    .orderBy(desc(actionItems.createdAt));
}

export async function updateActionItemForUser(
  userId: string,
  actionItemId: string,
  patch: ActionItemPatch,
) {
  const allowedKeys = [
    "description",
    "owner",
    "dueDate",
    "priority",
    "priorityReason",
    "projectTag",
    "done",
  ] as const;

  const updates: ActionItemPatch = {};
  for (const key of allowedKeys) {
    if (patch[key] !== undefined) {
      (updates as Record<string, unknown>)[key] = patch[key];
    }
  }

  if (Object.keys(updates).length === 0) {
    return null;
  }

  const [updated] = await db
    .update(actionItems)
    .set(updates)
    .where(
      and(eq(actionItems.id, actionItemId), eq(actionItems.userId, userId)),
    )
    .returning();

  return updated ?? null;
}

export async function deleteActionItemForUser(
  userId: string,
  actionItemId: string,
) {
  const deleted = await db
    .delete(actionItems)
    .where(
      and(eq(actionItems.id, actionItemId), eq(actionItems.userId, userId)),
    )
    .returning({ id: actionItems.id });

  return deleted.length > 0;
}
