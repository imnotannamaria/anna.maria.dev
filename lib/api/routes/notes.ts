import { Hono } from "hono"
import { dbUrl } from "@/lib/db/client"
import { countView } from "@/lib/notes/views"
import { getPublishedPosts } from "@/lib/velite"
import { clientIp, rateLimit } from "../middleware/rate-limit"

export const notes = new Hono()

/**
 * The counter at the end of a note. The page calls this once per visitor and note (it keeps the
 * number it is given), and the answer is that visitor's place: the count after them. Only a
 * published note's slug is counted, so nothing else can grow the table, and a caller is limited.
 */
notes.post(
  "/:slug/view",
  rateLimit({
    max: 30,
    windowMs: 10 * 60 * 1000,
    key: (c) => `notes-view:${clientIp(c.req.raw)}`,
  }),
  async (c) => {
    const slug = c.req.param("slug")
    if (!getPublishedPosts("en").some((post) => post.slug === slug)) {
      return c.json({ error: "not found" }, 404)
    }
    if (!dbUrl()) return c.json({ error: "unavailable" }, 503)
    const n = await countView(slug).catch(() => null)
    if (n === null) return c.json({ error: "unavailable" }, 503)
    return c.json({ n }, 200, { "Cache-Control": "no-store" })
  },
)
