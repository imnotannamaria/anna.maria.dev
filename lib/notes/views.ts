import "server-only"
import { sql } from "drizzle-orm"
import { createDb, dbUrl } from "@/lib/db/client"
import { noteViews } from "./schema"

/**
 * One more reader for a note, and their number: the count after this one. One statement, an
 * upsert, so two readers arriving together get two numbers and never the same. Null without a
 * database: the note reads fine, with no counter.
 */
export async function countView(slug: string): Promise<number | null> {
  const url = dbUrl()
  if (!url) return null
  const [row] = await createDb(url)
    .db.insert(noteViews)
    .values({ slug, views: 1 })
    .onConflictDoUpdate({
      target: noteViews.slug,
      set: { views: sql`${noteViews.views} + 1`, updatedAt: sql`now()` },
    })
    .returning({ views: noteViews.views })
  return row?.views ?? null
}
