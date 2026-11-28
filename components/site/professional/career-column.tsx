"use client"

import { useLocale, useTranslations } from "next-intl"
import type { Entry, EntryId, Month } from "./career"
import "./career-column.css"

const YEAR_PX = 64
/** Below this a card cannot hold its words, so it is drawn as a pill this tall. */
const PILL = 44

/**
 * The career as a column of years, newest at the top: each job a card as tall as it lasted, and
 * the degree and the postgrad as striped bands beside them. A card is a button that opens the
 * job's words under the history, like a bar of the other two views.
 */
export function CareerColumn({
  entries,
  today,
  open,
  onOpen,
}: {
  entries: Entry[]
  today: readonly [number, number, number]
  open: EntryId | undefined
  onOpen: (id: EntryId) => void
}) {
  const t = useTranslations("professional")
  const career = useTranslations("career")
  const locale = useLocale()
  const first = Math.min(...entries.map((entry) => entry.from[0]))
  // the top is the January after the last thing that ends (or now): nothing hangs empty above
  const ends = entries.map((entry) => (entry.until ? entry.until[0] : today[0]))
  const last = Math.max(today[0], ...ends) + 1
  const years = Array.from({ length: last - first + 1 }, (_, i) => last - i)
  const now: Month = [today[0], today[1]]
  // a month's distance from the top edge
  const y = ([year, month]: Month) => ((last - year) * 12 - (month - 1)) * (YEAR_PX / 12)
  const span = (entry: Entry) => {
    const end = entry.until ? ([entry.until[0], entry.until[1] + 1] as Month) : now
    const top = y(end)
    return { top, height: y(entry.from) - top }
  }
  const month = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" })
  const label = ([year, m]: Month) =>
    `${month.format(new Date(Date.UTC(year, m - 1, 1))).replace(".", "")} ${String(year).slice(2)}`

  return (
    <div className="st-tl" style={{ height: (years.length - 1) * YEAR_PX }}>
      {years.map((year, index) => (
        <div key={year} className="st-tl-year" style={{ top: index * YEAR_PX }} aria-hidden>
          <span className="text-mono-xs font-mono">{year}</span>
        </div>
      ))}
      {/* now: a dot on the axis, not a line across the cards */}
      <span className="st-tl-now" style={{ top: y([today[0], today[1] + 1]) }} aria-hidden />
      {entries
        .filter((entry) => entry.type === "study")
        .map((entry) => {
          const box = span(entry)
          return (
            <button
              key={entry.id}
              type="button"
              className="st-tl-study focus-ring"
              data-current={entry.current || undefined}
              aria-pressed={entry.id === open}
              aria-controls={`hist-${entry.id}`}
              aria-label={t("entryLabel", { org: entry.org, role: career(`${entry.id}.role`) })}
              onClick={() => onOpen(entry.id)}
              style={{ top: box.top + 2, height: box.height - 4 }}
            >
              <span className="st-tl-study-name text-mono-xs font-mono" aria-hidden>
                {entry.org}
              </span>
            </button>
          )
        })}
      {entries
        .filter((entry) => entry.type === "work")
        .map((entry) => {
          const box = span(entry)
          // a job that just began is too short for a card: a one-line pill, grown up from its
          // start into the room above now
          const pill = box.height < PILL
          if (pill) box.top = box.top + box.height - PILL
          return (
            <button
              key={entry.id}
              type="button"
              className="st-tl-card focus-ring"
              data-current={entry.current || undefined}
              data-pill={pill || undefined}
              aria-pressed={entry.id === open}
              aria-controls={`hist-${entry.id}`}
              onClick={() => onOpen(entry.id)}
              style={{ top: box.top + 4, height: (pill ? PILL : box.height) - 8 }}
            >
              <span className="st-tl-org text-mono-xs font-mono">{entry.org}</span>
              <span className="st-tl-what">
                <span className="text-heading-md font-serif">{career(`${entry.id}.role`)}</span>
                <span className="st-tl-dates text-mono-xs font-mono">
                  {label(entry.from)} – {entry.until ? label(entry.until) : t("now")}
                </span>
              </span>
            </button>
          )
        })}
    </div>
  )
}
