"use client"

import { useLocale, useTranslations } from "next-intl"
import { useEffect, useState, type CSSProperties, type KeyboardEvent, type RefObject } from "react"
import type { Activity as Data } from "@/lib/github/activity"
import "./activity.css"

const API = "/api/v1/site/github"
const DAYS = 30

/**
 * The strip and the last commit, read the first time the footer comes near the screen, like the
 * memory board: most visits never scroll that far, and GitHub is not asked for them.
 */
export function useActivity(root: RefObject<HTMLElement | null>) {
  const [data, setData] = useState<Data | null | undefined>(undefined)
  useEffect(() => {
    const el = root.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        fetch(API)
          .then((res) => (res.ok ? (res.json() as Promise<Data>) : null))
          .then(setData)
          .catch(() => setData(null))
      },
      { rootMargin: "200px" },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [root])
  return data
}

/** "2026-11-27" is a calendar day, not an instant: read it in UTC so no timezone moves it. */
function dayLabel(date: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`))
}

function ago(at: string, locale: string) {
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" })
  const minutes = Math.round((new Date(at).getTime() - Date.now()) / 60_000)
  if (Math.abs(minutes) < 60) return rtf.format(minutes, "minute")
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 24) return rtf.format(hours, "hour")
  return rtf.format(Math.round(hours / 24), "day")
}

/**
 * Thirty bars, a day each, as tall as each other and as dark as the day was busy. The caption
 * under them says the month's total, and the day under the pointer (or under the arrow keys)
 * while there is one.
 */
export function Strip({ data }: { data: Data | null | undefined }) {
  const t = useTranslations("footer.activity")
  const locale = useLocale()
  const [active, setActive] = useState<number | null>(null)
  // loading: thirty empty bars, so nothing moves when the data lands. Failed: nothing at all
  if (data === null || (data && !data.days)) return null
  const days = data?.days ?? Array.from({ length: DAYS }, () => null)
  const total = data?.days?.reduce((sum, day) => sum + day.count, 0)
  const day = active === null ? null : data?.days?.[active]

  const keys = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, Home: -days.length, End: days.length }[event.key]
    if (step === undefined) return
    event.preventDefault()
    setActive((now) =>
      Math.min(days.length - 1, Math.max(0, (now ?? (step < 0 ? days.length : -1)) + step)),
    )
  }

  return (
    <div className="st-ac" data-loading={data === undefined || undefined}>
      <div
        role="group"
        aria-label={t("aria")}
        aria-busy={data === undefined}
        tabIndex={0}
        className="st-ac-bars focus-ring"
        data-active={active === null ? undefined : ""}
        onPointerLeave={() => setActive(null)}
        onBlur={() => setActive(null)}
        onKeyDown={keys}
      >
        {days.map((entry, index) => (
          <span
            key={entry?.date ?? index}
            className="st-ac-bar"
            data-level={entry?.level ?? 0}
            // the picked day rises, and its neighbours rise a little with it, a wave
            data-near={active === null ? undefined : Math.min(3, Math.abs(active - index))}
            style={{ "--i": index } as CSSProperties}
            onPointerEnter={() => data && setActive(index)}
          />
        ))}
      </div>
      <p className="st-ac-caption text-mono-xs m-0 font-mono" aria-live="polite">
        {day ? (
          <span className="st-ac-day">
            {t("day", { date: dayLabel(day.date, locale), count: day.count })}
          </span>
        ) : (
          <>
            <span>{t("range")}</span>
            {total === undefined ? null : <span>{t("total", { count: total })}</span>}
          </>
        )}
      </p>
    </div>
  )
}

/** The newest commit on this very site, and its size, in the license line's colours. */
export function LastCommit({ data }: { data: Data | null | undefined }) {
  const t = useTranslations("footer.activity")
  const locale = useLocale()
  const commit = data?.commit
  // loading: a line the size of the real one, shimmering, so the band keeps its height
  if (data === undefined)
    return (
      <p className="st-ac-commit text-mono-sm m-0 font-mono" aria-hidden>
        <span className="st-ac-ghost" />
      </p>
    )
  if (!commit) return null
  return (
    <p className="st-ac-commit text-mono-sm m-0 font-mono">
      <span>{t("commit", { when: ago(commit.at, locale) })}</span>
      <span className="st-ac-plus">
        <span aria-hidden>+{commit.additions}</span>
        <span className="sr-only">{t("added", { count: commit.additions })}</span>
      </span>
      <span className="st-ac-minus">
        <span aria-hidden>−{commit.deletions}</span>
        <span className="sr-only">{t("removed", { count: commit.deletions })}</span>
      </span>
    </p>
  )
}
