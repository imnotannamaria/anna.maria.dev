import { Hono } from "hono"
import { localeFrom } from "@/lib/i18n/locales"
import { log as enLog } from "@/messages/en.json"
import { log as ptLog } from "@/messages/pt.json"
import { inLocale } from "@/lib/log/locale"
import { getPublishedEntries } from "@/lib/log/queries"
import { getLastCommit, getRecentDays } from "@/lib/github/activity"
import { siteConfig } from "@/lib/site-config"
import { byClient, rateLimit } from "../middleware/rate-limit"

export const site = new Hono()

/**
 * The log as the terminal and the chat read it: type, title, creator and date of every published
 * entry. The same entries /log shows, so there is nothing here a visitor cannot already see.
 * `?lang=pt` gives the titles as /pt/log shows them.
 *
 * It exists because those two sides live in the layout, which stays static: reading Postgres
 * there would make every page of the site dynamic. They ask for it when they are first opened.
 */
site.get(
  "/log",
  // its own bucket: the default key is the bare IP, which the other routes count on too
  rateLimit({
    max: 30,
    windowMs: 60_000,
    key: byClient("site-log"),
  }),
  async (c) => {
    const locale = localeFrom(c.req.query("lang"), null)
    const entries = (await getPublishedEntries()).map((entry) => inLocale(entry, locale))
    return c.json({
      entries: entries.map((entry) => ({
        type: (locale === "pt" ? ptLog : enLog).type[entry.type],
        title: entry.title,
        creator: entry.creator,
        loggedAt: entry.loggedAt,
      })),
    })
  },
)

/**
 * The footer's strip: the last days of public contributions, and the newest commit on this
 * site's own repository with the lines it added and removed. Both are public on GitHub already;
 * both are cached on the server (an hour, ten minutes), so a visitor never spends the token.
 */
site.get(
  "/github",
  rateLimit({
    max: 30,
    windowMs: 60_000,
    key: byClient("site-github"),
  }),
  async (c) => {
    const [days, commit] = await Promise.all([
      getRecentDays(siteConfig.githubUser),
      getLastCommit(`${siteConfig.githubUser}/anna.maria.dev`),
    ])
    return c.json({ days, commit })
  },
)
