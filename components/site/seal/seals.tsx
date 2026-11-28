"use client"

import { useLocale, useTranslations } from "next-intl"
import type { ReactNode } from "react"
import { CAREER_START_YEAR } from "@/lib/experience"
import { Disc, Ring, Seal, type SealHover, type SealShine } from "./seal"

/**
 * The site's seals, each with the page it lives on. Every word on them is in the messages, under
 * `seals`, so the ring reads in the page's language.
 */
export const SEAL_IDS = [
  "forkable",
  "pe",
  "wall",
  "shipped",
  "pixel",
  "dark",
  "end",
  "sides",
  "cat",
  "notFound",
  "notYou",
  "bugs",
  "top",
  "notAi",
  "lang",
  "since",
  "honeypot",
  "quiet",
  "cherry",
] as const
export type SealId = (typeof SEAL_IDS)[number]

type Art = { hover: SealHover; oval?: boolean; text: string; art: ReactNode }

function useSeal(id: SealId): Art {
  const t = useTranslations("seals")
  const pt = useLocale() === "pt"
  switch (id) {
    case "forkable":
      return {
        hover: "show",
        text: t("forkable.title"),
        art: (
          <>
            <Disc face="brand" inner="dash" />
            <text x="80" y="86" textAnchor="middle" fontSize="24" className="ink serif">
              {t("forkable.title")}
            </text>
            <text x="80" y="108" textAnchor="middle" fontSize="10" className="ink mono">
              {t("forkable.sub")}
            </text>
            <text className="a ink mono" x="80" y="56" textAnchor="middle" fontSize="11">
              {t("forkable.hover")}
            </text>
          </>
        ),
      }
    case "pe":
      return {
        hover: "ring",
        text: t("pe"),
        art: (
          <>
            <Disc face="light" inner="line" />
            <Ring text={t("pe")} />
            <text x="80" y="92" textAnchor="middle" fontSize="34" className="accent serif">
              PE
            </text>
          </>
        ),
      }
    case "wall":
      return {
        hover: "pulse",
        text: t("wall"),
        art: (
          <>
            <Disc face="brand" />
            <Ring text={t("wall")} spin={false} />
            <path
              className="a ink"
              d="M80 112 C46 90 46 60 64 56 C73 54 78 60 80 66 C82 60 87 54 96 56 C114 60 114 90 80 112Z"
            />
          </>
        ),
      }
    case "shipped":
      return {
        hover: "ring",
        text: t("shipped"),
        art: (
          <>
            <Disc face="dark" />
            <circle cx="80" cy="80" r="40" className="accent" />
            <Ring text={t("shipped")} />
            <path
              d="M62 80 L75 93 L99 67"
              className="st-seal-on-accent"
              strokeWidth="9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        ),
      }
    case "pixel":
      return {
        hover: "pixel",
        text: t("pixel"),
        art: (
          <>
            <Disc face="light" />
            <Ring text={t("pixel")} />
            {[62, 75, 88].flatMap((y) =>
              [62, 75, 88].map((x) =>
                x === 88 && y === 88 ? (
                  <rect key="off" className="b accent" x={x} y={y} width="11" height="11" />
                ) : (
                  <rect key={`${x}-${y}`} className="ink" x={x} y={y} width="11" height="11" />
                ),
              ),
            )}
          </>
        ),
      }
    case "dark":
      return {
        hover: "spin",
        text: t("dark"),
        art: (
          <>
            <Disc face="dark" inner="line" />
            <Ring text={t("dark")} />
            <g className="a">
              <circle cx="80" cy="80" r="26" className="st-seal-face-dark" strokeWidth="5" />
              <path d="M80 54 A26 26 0 0 1 80 106Z" className="ink" />
            </g>
            <circle cx="80" cy="80" r="5" className="accent" />
          </>
        ),
      }
    case "end":
      return {
        hover: "ring",
        text: t("end"),
        art: (
          <>
            <Disc face="light" inner="line" />
            <Ring text={t("end")} />
            <text x="80" y="86" textAnchor="middle" fontSize="15" className="ink mono">
              {t("endCenter")
                .split("→")
                .flatMap((part, index) =>
                  index === 0
                    ? [part]
                    : [
                        <tspan key="arrow" className="accent">
                          →
                        </tspan>,
                        part,
                      ],
                )}
            </text>
          </>
        ),
      }
    case "sides":
      return {
        hover: "slide",
        text: t("sides"),
        art: (
          <>
            <Disc face="dark" inner="line" />
            <Ring text={t("sides")} />
            <g className="ink-line" strokeWidth="3">
              <circle cx="58" cy="80" r="8" />
              <circle cx="80" cy="80" r="8" />
              <circle cx="102" cy="80" r="8" />
            </g>
            <circle className="a accent" cx="58" cy="80" r="8" />
          </>
        ),
      }
    case "cat":
      return {
        hover: "ring",
        text: t("cat"),
        art: (
          <>
            <Disc face="dark" inner="line" />
            <Ring text={t("cat")} />
            <text x="80" y="87" textAnchor="middle" fontSize="20" className="ink mono">
              <tspan className="accent">$</tspan> cat
            </text>
          </>
        ),
      }
    case "notFound":
      return {
        hover: "fall",
        text: t("notFound"),
        art: (
          <>
            <Disc face="light" inner="line" />
            <Ring text={t("notFound")} />
            <text className="a ink mono" x="80" y="90" textAnchor="middle" fontSize="28">
              404
            </text>
          </>
        ),
      }
    case "notYou":
      return {
        hover: "pulse",
        text: t("notYou"),
        art: (
          <>
            <Disc face="brand" inner="line" />
            <Ring text={t("notYou")} />
            <text className="a ink serif" x="80" y="98" textAnchor="middle" fontSize="52">
              !
            </text>
          </>
        ),
      }
    case "bugs":
      return {
        hover: "run",
        text: t("bugs"),
        art: (
          <>
            <Disc face="dark" inner="line" />
            <Ring text={t("bugs")} />
            <g className="a">
              <path
                className="ink-line"
                strokeWidth="3"
                strokeLinecap="round"
                d="M68 72 L60 66 M68 82 L58 82 M68 92 L60 98 M92 72 L100 66 M92 82 L102 82 M92 92 L100 98"
              />
              <ellipse cx="80" cy="84" rx="12" ry="16" className="accent" />
              <circle cx="80" cy="64" r="7" className="ink" />
            </g>
          </>
        ),
      }
    case "top":
      return {
        hover: "swap",
        text: t("top"),
        art: (
          <>
            <Disc face="light" inner="line" />
            <Ring text={t("top")} />
            <text className="b ink mono" x="80" y="87" textAnchor="middle" fontSize="19">
              00:00
            </text>
            <text className="a accent mono" x="80" y="87" textAnchor="middle" fontSize="19">
              {t("topHover")}
            </text>
          </>
        ),
      }
    case "notAi":
      return {
        hover: "show",
        text: t("notAi"),
        art: (
          <>
            <Disc face="dark" inner="line" />
            <Ring text={t("notAi")} />
            <text x="80" y="96" textAnchor="middle" fontSize="40" className="ink serif">
              30&apos;
            </text>
            <path
              className="a accent-line"
              d="M54 88 L106 72"
              strokeWidth="7"
              strokeLinecap="round"
            />
          </>
        ),
      }
    case "lang":
      return {
        hover: "swap",
        text: t("lang"),
        art: (
          <>
            <Disc face="brand" inner="line" />
            <Ring text={t("lang")} />
            <text className="b ink serif" x="80" y="94" textAnchor="middle" fontSize="38">
              {pt ? "PT" : "EN"}
            </text>
            <text className="a ink serif" x="80" y="94" textAnchor="middle" fontSize="38">
              {pt ? "EN" : "PT"}
            </text>
          </>
        ),
      }
    case "since": {
      const now = new Date().getFullYear()
      return {
        hover: "swap",
        text: t("since", { year: CAREER_START_YEAR }),
        art: (
          <>
            <Disc face="dark" inner="line" />
            <Ring text={t("since", { year: CAREER_START_YEAR })} />
            <text
              suppressHydrationWarning
              className="b ink mono"
              x="80"
              y="85"
              textAnchor="middle"
              fontSize="12"
            >
              {now} − {CAREER_START_YEAR}
            </text>
            <text
              suppressHydrationWarning
              className="a accent serif"
              x="80"
              y="94"
              textAnchor="middle"
              fontSize="38"
            >
              = {now - CAREER_START_YEAR}
            </text>
          </>
        ),
      }
    }
    case "honeypot":
      return {
        hover: "pulse",
        text: t("honeypot"),
        art: (
          <>
            <Disc face="light" inner="line" />
            <Ring text={t("honeypot")} />
            <path
              className="a accent st-seal-outline"
              d="M80 56 L101 68 V92 L80 104 L59 92 V68Z"
              strokeWidth="3"
            />
          </>
        ),
      }
    case "quiet":
      return {
        hover: "ring",
        text: t("quiet"),
        art: (
          <>
            <Disc face="light" />
            <circle cx="80" cy="80" r="42" className="st-seal-face-dark" strokeWidth="0" />
            <Ring text={t("quiet")} />
            {/* the board's ◆ is not drawn on the new site: initials in its place */}
            {/* lowercase with no ascender: the baseline sits half an x-height below the middle,
                and the italic leans right, so the word is pulled back a little */}
            <text x="78" y="88" textAnchor="middle" fontSize="32" className="accent serif">
              am
            </text>
          </>
        ),
      }
    case "cherry":
      return {
        hover: "pose",
        oval: true,
        text: t("cherry"),
        art: (
          <>
            <ellipse cx="180" cy="120" rx="164" ry="104" className="st-seal-face-cherry" />
            <ellipse
              cx="180"
              cy="120"
              rx="144"
              ry="84"
              className="ink-line"
              strokeWidth="2"
              strokeDasharray="3 7"
            />
            <g className="a ink serif" textAnchor="middle" fontSize="74">
              <text x="170" y="116">
                Cherry
              </text>
              <text x="196" y="178">
                Colby
              </text>
            </g>
          </>
        ),
      }
  }
}

/** One of the site's seals, by its id. */
/**
 * Seals stuck on a page, overlapping a little, each at its own tilt. `corner` puts them on the
 * top right of the nearest positioned ancestor once the screen is wide enough; until then, and
 * without it, they sit in the flow as a row.
 */
export function SealSpot({
  ids,
  corner = false,
  className,
}: {
  ids: SealId[]
  corner?: boolean
  className?: string
}) {
  return (
    <div
      className={className ? `st-seal-spot ${className}` : "st-seal-spot"}
      data-corner={corner || undefined}
    >
      {ids.map((id, index) => (
        <SiteSeal key={id} id={id} index={index} />
      ))}
    </div>
  )
}

/**
 * One seal stuck on a corner of the element around it, half over its edge, the way a sticker is
 * stuck on a laptop: never two side by side. The element around it is positioned and does not
 * clip.
 */
export function SealStick({
  id,
  corner,
  index,
}: {
  id: SealId
  corner: "tl" | "tr" | "bl" | "br"
  index?: number
}) {
  return (
    <span className="st-seal-stick" data-corner={corner}>
      <SiteSeal id={id} index={index} />
    </span>
  )
}

export function SiteSeal({
  id,
  shine,
  index,
  size,
  still = false,
  className,
}: {
  id: SealId
  shine?: SealShine
  index?: number
  size?: number
  /** no hover of its own and no shine: for a seal that already moves as something else */
  still?: boolean
  className?: string
}) {
  const t = useTranslations("seals")
  const seal = useSeal(id)
  return (
    <Seal
      label={t("aria", { text: seal.text })}
      hover={still ? "none" : seal.hover}
      oval={seal.oval}
      shine={still ? "none" : shine}
      index={index}
      size={size}
      className={className}
    >
      {seal.art}
    </Seal>
  )
}
