"use client"

import { useTranslations } from "next-intl"
import { ArrowLink } from "@/app/components/entrepta/arrow-link"
import { Hint } from "@/components/site/hint"
import { tileClass } from "@/components/site/tile"
import { ClockCounterClockwiseIcon, CursorClickIcon } from "@phosphor-icons/react"
import { motion, useReducedMotion, type Variants } from "motion/react"
import { useRef, useState, type CSSProperties, type PointerEvent } from "react"
import { CardFooter, CardHeader, CardLabel } from "@/app/components/entrepta/card"
import { SegmentedControl } from "@/app/components/entrepta/segmented-control"
import { TechBadge } from "@/components/about/tech-badge"
import { EASE_OUT, revealViewport } from "@/lib/motion"
import { axis, hasStarted, isCurrent, period, type Entry } from "./career"
import { OrgMark } from "./org-mark"
import { CareerColumn } from "./career-column"

type Mode = "timeline" | "byYear"

/**
 * Below this share of the axis (about 90px at its narrowest) a bar cannot hold its name, and the
 * name is written outside it, just before its start.
 */
const SHORT_BAR = 14

/**
 * Work and study on one axis of years: a bar per period, a line for now, and a line that follows
 * the pointer and names the month under it. Solid is work, striped is study. Clicking a bar opens
 * what happened then; the switch turns the bars into a full-width list.
 *
 * Motion: the entrance belongs to the chart area, which has a real size, and the bars answer
 * through variants, drawing left to right with a clip-path. Switching modes is `layout` on the
 * bar's button, so the two never fight. The pointer line moves by a transform written straight
 * on the element: nothing re-renders.
 */
export function History({
  entries,
  today,
  careerYears,
}: {
  entries: Entry[]

  today: readonly [number, number, number]
  careerYears: number
}) {
  const reduce = useReducedMotion() ?? false
  const t = useTranslations("professional")
  const career = useTranslations("career")
  const date = useTranslations("date")
  const monthName = (index: number) =>
    date(`months.${(index + 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12}`)
  const [mode, setMode] = useState<Mode>("timeline")
  const [open, setOpen] = useState(
    // the job of today, or else the latest that has begun: never one still to come
    entries.find((entry) => isCurrent(entry, today) && entry.type === "work")?.id ??
      entries.find((entry) => entry.type === "work" && hasStarted(entry, today))?.id ??
      entries[0]?.id,
  )
  const ruler = axis(entries, today)

  const area = useRef<HTMLDivElement>(null)
  const pointer = useRef<HTMLDivElement>(null)
  const pointerMonth = useRef<HTMLSpanElement>(null)

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = area.current?.getBoundingClientRect()
    const line = pointer.current
    if (!box || !line || box.width === 0) return
    const x = Math.min(Math.max(event.clientX - box.left, 0), box.width)
    line.style.transform = `translateX(${x}px)`
    line.dataset.active = ""
    const month = Math.min(Math.floor((x / box.width) * ruler.months), ruler.months - 1)
    if (pointerMonth.current) {
      pointerMonth.current.textContent = date("monthYear", {
        month: monthName(month % 12),
        year: String(ruler.start + Math.floor(month / 12)),
      })
    }
  }
  const release = () => {
    if (pointer.current) delete pointer.current.dataset.active
  }

  const line: Variants = reduce
    ? { hidden: { opacity: 0 }, shown: { opacity: 1, transition: { duration: 0 } } }
    : {
        hidden: { opacity: 0, clipPath: "inset(-8px 100% -8px -8px)" },
        shown: {
          opacity: 1,
          clipPath: "inset(-8px -8px -8px -8px)",
          transition: { duration: 0.7, ease: EASE_OUT },
        },
      }

  return (
    <section className={tileClass(undefined, "st-hist")} data-mode={mode}>
      <CardHeader>
        <CardLabel as="h2" icon={<ClockCounterClockwiseIcon />}>
          {t("history")}
        </CardLabel>
        <SegmentedControl
          size="sm"
          aria-label={t("view")}
          className="st-hist-mode"
          options={[
            { value: "timeline", label: t("timeline") },
            { value: "byYear", label: t("byYear") },
          ]}
          value={mode}
          onValueChange={(value) => setMode(value as Mode)}
        />
      </CardHeader>
      {/* how it works, before anyone has to guess, as on /projects */}
      <Hint icon={<CursorClickIcon aria-hidden size={13} />}>
        <span>{t("legend")}</span>
      </Hint>

      {mode === "byYear" ? (
        <div className="st-hist-column">
          <CareerColumn entries={entries} today={today} open={open} onOpen={setOpen} />
        </div>
      ) : (
        // the trigger is the scroll box: the area inside is wider than a phone, and a quarter
        // of it took more than half its height
        <motion.div
          className="st-hist-roll"
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          <motion.div
            ref={area}
            className="st-hist-area"
            style={{ "--years": ruler.years.length } as CSSProperties}
            variants={{
              hidden: {},

              shown: {
                transition: reduce ? {} : { staggerChildren: 0.1, delayChildren: 0.15 },
              },
            }}
            onPointerMove={follow}
            onPointerLeave={release}
          >
            <div className="st-hist-axis text-mono-xs font-mono" aria-hidden>
              {ruler.years.map((year) => (
                <span key={year}>{year}</span>
              ))}
            </div>

            <div className="st-hist-lines">
              {entries.map((entry) => {
                const { left, width, reach, upcoming } = ruler.range(entry)
                const selected = entry.id === open
                // the bar runs from its real start: what happened is filled, an ongoing job's
                // future is a dashed tail to the end of the axis. Too short for its name, the
                // name sits outside, before the bar, never the bar moved back to fit it
                const short = reach < SHORT_BAR
                return (
                  <motion.div key={entry.id} variants={line}>
                    <motion.button
                      type="button"
                      layout={!reduce}
                      transition={{ layout: { type: "spring", stiffness: 260, damping: 30 } }}
                      className="st-hist-bar focus-ring text-mono-sm font-mono"
                      data-type={entry.type}
                      data-short={short || undefined}
                      data-ongoing={entry.until ? undefined : ""}
                      data-upcoming={upcoming || undefined}
                      aria-pressed={selected}
                      aria-controls={`hist-${entry.id}`}
                      onClick={() => setOpen(entry.id)}
                      style={
                        {
                          marginLeft: `${left}%`,
                          width: `${reach}%`,
                          borderRadius: 8,
                          "--solid": reach ? `${(width / reach) * 100}%` : "0%",
                        } as CSSProperties
                      }
                    >
                      <motion.span layout={reduce ? false : "position"} className="st-hist-label">
                        <OrgMark id={entry.id} size={22} />
                        <span className="shrink-0 font-medium text-[var(--fg-primary)]">
                          {entry.org}
                        </span>
                        <span className="st-hist-role min-w-0 flex-1 truncate text-left text-[var(--fg-secondary)]">
                          {career(`${entry.id}.role`)}
                        </span>
                        <span className="st-hist-when text-mono-xs ml-auto shrink-0 text-[var(--fg-muted)]">
                          {entry.until ? (
                            period(entry)
                          ) : (
                            <>
                              {entry.from[0]} –{" "}
                              <span className="text-[var(--fg-brand-text)]">{t("now")}</span>
                            </>
                          )}
                        </span>
                      </motion.span>
                    </motion.button>
                  </motion.div>
                )
              })}
            </div>

            <div
              className="st-hist-now"
              style={{ left: `${(ruler.now / ruler.months) * 100}%` }}
              aria-hidden
            >
              <span className="text-mono-xs font-mono">{t("now")}</span>
            </div>

            <div ref={pointer} className="st-hist-pointer" aria-hidden>
              <span ref={pointerMonth} className="text-mono-xs font-mono" />
            </div>
          </motion.div>
        </motion.div>
      )}

      <div className="st-hist-detail">
        {entries.map((entry) => (
          <section
            key={entry.id}
            id={`hist-${entry.id}`}
            hidden={entry.id !== open}
            aria-label={t("entryLabel", { org: entry.org, role: career(`${entry.id}.role`) })}
          >
            <div className="st-enter st-hist-body" data-stats={entry.stats.length ? "" : undefined}>
              <div className="flex min-w-0 flex-col gap-3">
                <h3 className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-heading-lg font-serif text-[var(--fg-primary)]">
                    {entry.org}
                  </span>
                  <span className="text-mono-sm font-mono text-[var(--fg-secondary)]">
                    {career(`${entry.id}.role`)}
                  </span>
                  <span className="text-mono-sm font-mono text-[var(--fg-muted)]">
                    {period(entry, t("present"))}
                  </span>
                </h3>
                {entry.site ? (
                  <ArrowLink href={entry.site} external className="text-mono-sm self-start">
                    {entry.site.replace(/^https:\/\/(www\.)?/, "").replace(/\/.*$/, "")}
                  </ArrowLink>
                ) : null}
                {/* with no figures beside it, the text takes the whole card */}
                <p
                  className={`text-body-md font-sans text-[var(--fg-secondary)] ${entry.stats.length ? "max-w-[70ch]" : ""}`}
                >
                  {career(`${entry.id}.text`)}
                </p>
                {entry.tags.length ? (
                  <ul className="flex flex-wrap gap-1.5" aria-label={t("stack")}>
                    {entry.tags.map((tag) => (
                      <li key={tag}>
                        <TechBadge name={tag} />
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              {entry.stats.length ? (
                <dl className="st-hist-stats">
                  {entry.stats.map((stat, index) => (
                    <div key={stat.what}>
                      <dt className="text-mono-xs font-mono text-[var(--fg-muted)]">
                        {entry.id === "cesar" || entry.id === "avanade"
                          ? career(`${entry.id}.stats.${index as 0 | 1 | 2}`)
                          : stat.what}
                      </dt>
                      <dd className="text-heading-lg font-serif text-[var(--fg-primary)]">
                        {stat.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
          </section>
        ))}
      </div>

      <CardFooter>
        <span className="text-[var(--fg-brand-text)]">{t("yearsIn", { years: careerYears })}</span>
      </CardFooter>
    </section>
  )
}
