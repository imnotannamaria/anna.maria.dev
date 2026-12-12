"use client"

import { useState, type PointerEvent, type ReactNode } from "react"
import { motion, useReducedMotion, type Variants } from "motion/react"
import { useTranslations } from "next-intl"
import {
  FolderSimpleIcon,
  GitCommitIcon,
  GithubLogoIcon,
  LockSimpleIcon,
  WarningIcon,
} from "@phosphor-icons/react"
import { ArrowLink } from "@/app/components/entrepta/arrow-link"
import { RollingNumber } from "@/app/components/entrepta/rolling-number"
import { Skeleton } from "@/app/components/entrepta/skeleton"
import { SHORTLOG_DAYS, SHORTLOG_ROWS } from "@/lib/github/shortlog-constants"
import type { Shortlog, ShortlogRow } from "@/lib/github/shortlog"
import type { CardState } from "@/lib/card-state"
import { EASE_OUT } from "@/lib/motion"
import { ScreenLink } from "@/components/site/screen-link"
import "./shortlog.css"

/** The figure's line, in px: `text-display-lg` is 64 / 1. */
const FIGURE = 64

/**
 * The body of the card: the month's figure, the rows and the foot. Every state keeps the
 * same parts at the same heights (the rows' box is sized to five rows, empty or not), so
 * nothing moves when GitHub answers and the card stays the apps' height beside it.
 */
export function ShortlogBody({ state, profile }: { state: CardState<Shortlog>; profile: string }) {
  const t = useTranslations("professional.shortlog")
  const data = state.kind === "ok" || state.kind === "stale" ? state.data : null

  if (state.kind === "loading") return <Loading profile={profile} />

  if (!data) {
    return (
      <>
        <Figure value="?" muted caption={t("errorCaption")} />
        <Blank
          icon={<WarningIcon aria-hidden size={20} className="text-[var(--status-error-fg)]" />}
          title={t("errorTitle")}
          body={t("errorBody")}
        />
        <Foot profile={profile} />
      </>
    )
  }

  if (data.rows.length === 0) {
    return (
      <>
        <Figure value="0" muted caption={t("emptyCaption")} />
        <Blank
          icon={<GitCommitIcon aria-hidden size={20} className="text-[var(--fg-muted)]" />}
          title={t("emptyTitle", { days: SHORTLOG_DAYS })}
          body={t("emptyBody")}
        />
        <Foot profile={profile} hidden={data.private} />
      </>
    )
  }

  return <Rows data={data} profile={profile} />
}

/**
 * The rows, and the hover that ties them to the figure: point at a row and it takes an
 * editor's current-line highlight, the others step back, and the figure rolls from the
 * month's total to that repository's count. Leave the list and it rolls back.
 *
 * Mouse and keyboard only: a tap on a phone goes straight to the link, and iOS holds the first
 * tap back as a hover when a mouse handler changes the page, so `pointerType` gates it. Moving
 * between rows never clears the state, only leaving the list does, so the figure goes from one
 * repository to the next without dipping back to the total.
 */
function Rows({ data, profile }: { data: Shortlog; profile: string }) {
  const t = useTranslations("professional.shortlog")
  const reduce = useReducedMotion() ?? false
  const [active, setActive] = useState<string | null>(null)
  const pointed = data.rows.find((row) => row.id === active) ?? null
  const max = data.rows[0]?.commits || 1

  // The trigger is the list, which has an honest box; a bar at scaleX 0 has no area, and an
  // observer on it would never fire. The bars hear "show" through variants. The stagger lives
  // on the entrance only, so a later hover never waits it out.
  const list: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : 0.06, delayChildren: reduce ? 0 : 0.15 } },
  }
  const bar: Variants = {
    hidden: { scaleX: reduce ? 1 : 0 },
    show: { scaleX: 1, transition: { duration: reduce ? 0 : 0.6, ease: EASE_OUT } },
  }

  // The figure keeps the total's width and is padded with figure spaces rather than shrinking:
  // RollingNumber keys its digits by position, so "184" turning into "41" unpadded would slide
  // both digits a place as they rolled. Padded, the hundreds go and the rest turn in place.
  const width = String(data.total).length
  const figure = String(pointed ? pointed.commits : data.total).padStart(width, " ")
  const caption = pointed
    ? t("share", {
        repo: pointed.name,
        share: Math.round((pointed.commits / Math.max(data.total, 1)) * 100),
      })
    : t("total", { count: data.total, repos: data.repos })

  return (
    <>
      <Figure value={figure} caption={caption} captionKey={pointed?.id ?? "total"} />
      <motion.ul
        className="st-sl-rows"
        variants={list}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setActive(null)
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setActive(null)
        }}
      >
        {data.rows.map((row) => (
          <Row
            key={row.id}
            row={row}
            width={row.commits / max}
            bar={bar}
            state={active === null ? "rest" : active === row.id ? "active" : "dim"}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setActive(row.id)
            }}
            onFocus={() => setActive(row.id)}
          />
        ))}
      </motion.ul>
      <Foot profile={profile} more={data.more} hidden={data.private} />
    </>
  )
}

/**
 * One repository: its name, count and bar in one link (to its page on the site when it has
 * one, to GitHub when not, said by the icon), and under it the last commit, a link of its own.
 * The name truncates and the count never does: a number cut in half is a wrong number.
 */
function Row({
  row,
  width,
  bar,
  state,
  onPointerEnter,
  onFocus,
}: {
  row: ShortlogRow
  width: number
  bar: Variants
  state: "rest" | "active" | "dim"
  onPointerEnter: (event: PointerEvent) => void
  onFocus: () => void
}) {
  const t = useTranslations("professional.shortlog")
  const name = (
    <>
      {row.owner ? <span className="text-[var(--fg-muted)]">{row.owner}/</span> : null}
      {row.name}
    </>
  )
  const head = (
    <>
      <span className="st-sl-slot" aria-hidden>
        {row.project ? (
          <FolderSimpleIcon size={14} className="text-[var(--fg-brand)]" />
        ) : (
          <GithubLogoIcon size={14} className="text-[var(--fg-muted)]" />
        )}
      </span>
      <span className="st-sl-name text-mono-md font-mono">{name}</span>
      <span className="st-sl-count text-mono-sm font-mono">
        <span aria-hidden>{row.commits}</span>
        <span className="sr-only">{t("count", { count: row.commits })}</span>
      </span>
      <span className="st-sl-track" aria-hidden>
        <motion.span
          className="st-sl-fill"
          variants={bar}
          style={{ width: `${Math.max(4, width * 100)}%`, originX: 0 }}
        />
      </span>
    </>
  )

  return (
    <li className="st-sl-row" data-state={state} onPointerEnter={onPointerEnter} onFocus={onFocus}>
      {row.project ? (
        <ScreenLink to={`project:${row.project}`} className="st-sl-head focus-ring">
          {head}
        </ScreenLink>
      ) : (
        <a
          href={row.url}
          target="_blank"
          rel="noopener noreferrer"
          className="st-sl-head focus-ring"
        >
          {head}
        </a>
      )}
      {row.latest ? (
        <a
          href={row.latest.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("commitLabel", {
            repo: row.name,
            ago: row.latest.ago,
            message: row.latest.message,
          })}
          className="st-sl-commit text-mono-sm focus-ring font-mono"
        >
          <span className="st-sl-message">{row.latest.message}</span>
          <span className="st-sl-ago">{row.latest.ago}</span>
        </a>
      ) : (
        <p className="st-sl-commit st-sl-missing text-mono-sm m-0 font-mono">{t("noCommit")}</p>
      )}
    </li>
  )
}

/**
 * The month's figure and its caption. The caption fades in its new words when the pointed row
 * changes, so it has a key of its own.
 */
function Figure({
  value,
  caption,
  captionKey = "total",
  muted,
}: {
  value: string
  caption: string
  captionKey?: string
  muted?: boolean
}) {
  const reduce = useReducedMotion() ?? false
  return (
    <div className="st-sl-figure">
      <span
        className="text-display-lg font-serif"
        style={{ color: muted ? "var(--fg-muted)" : "var(--fg-primary)", letterSpacing: "-0.02em" }}
      >
        {/\d/.test(value) ? <RollingNumber value={value} height={FIGURE} /> : value}
      </span>
      <motion.span
        key={captionKey}
        initial={{ opacity: 0, y: reduce ? 0 : 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.25, ease: EASE_OUT }}
        className="st-sl-caption text-mono-sm font-mono"
      >
        {caption}
      </motion.span>
    </div>
  )
}

/** The empty and the failed month: the rows' box, holding a line and what to do about it. */
function Blank({ icon, title, body }: { icon: ReactNode; title: string; body: string }) {
  return (
    <div className="st-sl-rows st-sl-blank">
      {icon}
      <p className="text-mono-md m-0 font-mono text-[var(--fg-primary)]">{title}</p>
      <p className="text-body-md m-0 max-w-[20rem] font-sans text-[var(--fg-secondary)]">{body}</p>
    </div>
  )
}

/** "+ N repos", the profile, and what stayed private. Present in every state, so the way out is. */
function Foot({
  profile,
  more,
  hidden,
}: {
  profile: string
  more?: Shortlog["more"]
  hidden?: number
}) {
  const t = useTranslations("professional.shortlog")
  return (
    <div className="st-sl-foot">
      <div className="st-sl-foot-line">
        {more && more.repos > 0 ? (
          <span className="st-sl-more text-mono-sm font-mono">
            {t("more", { repos: more.repos, commits: more.commits })}
          </span>
        ) : null}
        <ArrowLink
          href={profile}
          external
          data-sound="click"
          className="st-sl-profile text-mono-sm text-[var(--fg-brand-text)]"
        >
          {t("github")}
        </ArrowLink>
      </div>
      {hidden ? (
        <p className="st-sl-private text-mono-sm m-0 font-mono">
          <span className="st-sl-slot" aria-hidden>
            <LockSimpleIcon size={12} />
          </span>
          {t("private", { count: hidden })}
        </p>
      ) : null}
    </div>
  )
}

/** The figure and the rows in grey at their own sizes. The profile link already works. */
function Loading({ profile }: { profile: string }) {
  const t = useTranslations("professional.shortlog")
  return (
    <>
      <div className="st-sl-figure" aria-hidden>
        <Skeleton style={{ width: 112, height: 52, borderRadius: 8 }} />
        <Skeleton style={{ width: 200, height: 12, borderRadius: 4 }} />
      </div>
      <ul className="st-sl-rows" aria-hidden>
        {Array.from({ length: SHORTLOG_ROWS }, (_, i) => (
          <li key={i} className="st-sl-row">
            <span className="st-sl-head">
              <span className="st-sl-slot">
                <Skeleton delay={i * 0.05} style={{ width: 14, height: 14, borderRadius: 4 }} />
              </span>
              <span className="st-sl-name">
                <Skeleton
                  delay={i * 0.05}
                  style={{ width: `${[46, 30, 36, 26, 58][i]}%`, height: 12, borderRadius: 4 }}
                />
              </span>
              <span className="st-sl-count">
                <Skeleton delay={i * 0.05} style={{ width: 24, height: 12, borderRadius: 4 }} />
              </span>
              <span className="st-sl-track" />
            </span>
            <span className="st-sl-commit">
              <span className="st-sl-message">
                <Skeleton
                  delay={i * 0.05}
                  style={{ width: `${[70, 62, 80, 74, 55][i]}%`, height: 10, borderRadius: 4 }}
                />
              </span>
            </span>
          </li>
        ))}
      </ul>
      {/* Outside the aria-hidden boxes: a status under a hidden ancestor is never announced. */}
      <span className="sr-only" role="status">
        {t("loading")}
      </span>
      <Foot profile={profile} />
    </>
  )
}
