import { relations } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

export const noteSourceTypeEnum = pgEnum("note_source_type", [
  "text",
  "image",
  "audio",
]);

export const actionPriorityEnum = pgEnum("action_priority", [
  "high",
  "medium",
  "low",
]);

export const notes = pgTable(
  "notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    sourceType: noteSourceTypeEnum("source_type").notNull().default("text"),
    rawText: text("raw_text").notNull(),
    summary: text("summary").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("notes_user_id_created_at_idx").on(table.userId, table.createdAt),
  ],
);

export const actionItems = pgTable(
  "action_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    noteId: uuid("note_id")
      .notNull()
      .references(() => notes.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    description: text("description").notNull(),
    owner: text("owner"),
    dueDate: date("due_date", { mode: "string" }),
    priority: actionPriorityEnum("priority").notNull().default("medium"),
    priorityReason: text("priority_reason"),
    projectTag: text("project_tag"),
    done: boolean("done").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("action_items_user_done_due_idx").on(
      table.userId,
      table.done,
      table.dueDate,
    ),
    index("action_items_user_priority_idx").on(table.userId, table.priority),
    index("action_items_note_id_idx").on(table.noteId),
  ],
);

export const rateLimits = pgTable(
  "rate_limits",
  {
    bucket: text("bucket").notNull(),
    windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
    count: integer("count").notNull().default(0),
  },
  (table) => [
    primaryKey({ columns: [table.bucket, table.windowStart] }),
    index("rate_limits_window_start_idx").on(table.windowStart),
  ],
);

export const notesRelations = relations(notes, ({ one, many }) => ({
  user: one(user, {
    fields: [notes.userId],
    references: [user.id],
  }),
  actionItems: many(actionItems),
}));

export const actionItemsRelations = relations(actionItems, ({ one }) => ({
  note: one(notes, {
    fields: [actionItems.noteId],
    references: [notes.id],
  }),
  user: one(user, {
    fields: [actionItems.userId],
    references: [user.id],
  }),
}));
