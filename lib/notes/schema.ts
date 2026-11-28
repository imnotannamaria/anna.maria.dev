import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core"

/** Mirrors docs/sql/010-note-views.sql: how many people reached the end of each note. */
export const noteViews = pgTable("note_views", {
  slug: text("slug").primaryKey(),
  views: integer("views").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
})
