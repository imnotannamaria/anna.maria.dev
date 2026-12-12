"use client"

import { useLocale, useTranslations } from "next-intl"
import { OrgMark } from "./org-mark"
import { isCurrent, type Entry, type EntryId, type Month } from "./career"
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
  // the top is the January after the last thing that ends, and at least a year past now, the
  // same span as the timeline: room above now for what is still going on
  const ends = entries.map((entry) => (entry.until ? entry.until[0] : today[0]))
  const last = Math.max(today[0] + 1, ...ends) + 1
  const years = Array.from({ length: last - first + 1 }, (_, i) => last - i)
  const now: Month = today
  const daysIn = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate()
  // the distance from the top edge, by the day where a date has one; an end includes its last day
  // (or its last month, without a day)
  const y = ([year, month, day]: Month, edge: "start" | "end" = "start") => {
    const into =
      day === undefined
        ? edge === "start"
          ? 0
          : 1
        : (edge === "start" ? day - 1 : day) / daysIn(year, month)
    return ((last - year) * 12 - (month - 1) - into) * (YEAR_PX / 12)
  }
  const span = (entry: Entry) => {
    const top = entry.until ? y(entry.until, "end") : y(now)
    return { top, height: Math.max(0, y(entry.from) - top), upcoming: y(entry.from) < y(now) }
  }
  // the year in full, and the day where the date has one ("30 Nov 2026"): a two-digit year
  // after a month ("nov 26") reads as a day
  const label = ([year, m, day]: Month) =>
    new Intl.DateTimeFormat(locale, {
      ...(day === undefined ? {} : { day: "numeric" }),
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    })
      .format(new Date(Date.UTC(year, m - 1, day ?? 1)))
      .replace(/\./g, "")

  return (
    <div className="st-tl" style={{ height: (years.length - 1) * YEAR_PX }}>
      {years.map((year, index) => (
        <div key={year} className="st-tl-year" style={{ top: index * YEAR_PX }} aria-hidden>
          <span className="text-mono-xs font-mono">{year}</span>
        </div>
      ))}
      {/* now: the same line as the timeline's, across the time */}
      <span className="st-tl-now" style={{ top: y(now) }} aria-hidden>
        <span className="text-mono-xs font-mono">{t("now")}</span>
      </span>
      {entries
        .filter((entry) => entry.type === "study")
        .map((entry) => {
          const box = span(entry)
          return (
            <button
              key={entry.id}
              type="button"
              className="st-tl-study focus-ring"
              data-current={isCurrent(entry, today) || undefined}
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
          // a job that just began, or has not begun, is too short for a card: a one-line pill,
          // grown up from its start into the room above now, its future
          const pill = box.height < PILL
          if (pill) box.top = y(entry.from) - PILL
          return (
            <button
              key={entry.id}
              type="button"
              className="st-tl-card focus-ring"
              data-current={isCurrent(entry, today) || undefined}
              data-pill={pill || undefined}
              aria-pressed={entry.id === open}
              aria-controls={`hist-${entry.id}`}
              onClick={() => onOpen(entry.id)}
              style={{ top: box.top + 4, height: (pill ? PILL : box.height) - 8 }}
            >
              <span className="st-tl-org text-mono-xs font-mono">
                <OrgMark id={entry.id} size={20} />
                {entry.org}
              </span>
              <span className="st-tl-what">
                <span className="text-heading-md font-serif">{career(`${entry.id}.role`)}</span>
                {/* a pill says only when it began, on one line: the whole range ran to three
                    lines on a narrow column and pushed the role down to a few letters */}
                <span className="st-tl-dates text-mono-xs font-mono">
                  {pill
                    ? label(entry.from)
                    : `${label(entry.from)} – ${entry.until ? label(entry.until) : t("now")}`}
                </span>
              </span>
            </button>
          )
        })}
    </div>
  )
}
