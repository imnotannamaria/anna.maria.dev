import { useId, type CSSProperties, type ReactNode } from "react"
import "./seal.css"

/**
 * A seal: a round sticker with a line of text running around it, drawn in SVG on a 160 × 160
 * box. It is a real object, like a photo, so its dark and white are the zinc primitives, which do
 * not change with the mode; its accent is `--fg-brand`, and ink on that accent `--fg-on-brand`.
 *
 * What moves on hover is named by `hover` and lives in seal.css, so it also runs when a link or
 * button around the seal has focus. The shine that passes every few seconds is `shine`.
 */
export type SealHover =
  | "ring"
  | "show"
  | "pulse"
  | "spin"
  | "slide"
  | "fall"
  | "run"
  | "pixel"
  | "swap"
  | "pose"
  | "fly"
  | "none"
export type SealShine = "sweep" | "sparkle" | "rim" | "none"
export type SealFace = "dark" | "light" | "brand"

export function Seal({
  label,
  hover,
  shine = "sweep",
  index = 0,
  size,
  oval = false,
  children,
  className,
}: {
  label: string
  hover: SealHover
  shine?: SealShine
  /** staggers the shine, so the seals of one page do not shine at once */
  index?: number
  size?: number
  oval?: boolean
  children: ReactNode
  className?: string
}) {
  return (
    <span
      role="img"
      aria-label={label}
      className={className ? `st-seal ${className}` : "st-seal"}
      data-hover={hover}
      data-shine={shine}
      data-oval={oval || undefined}
      style={{ ...(size ? { "--size": `${size}px` } : null), "--i": index } as CSSProperties}
    >
      <svg viewBox={oval ? "0 0 360 240" : "0 0 160 160"} aria-hidden>
        {children}
      </svg>
      {shine === "none" ? null : (
        <span className="st-seal-shine" aria-hidden>
          {shine === "sparkle" ? (
            <>
              <i />
              <i />
              <i />
            </>
          ) : null}
        </span>
      )}
    </span>
  )
}

/** The round body: a disc with its die-cut rim, and an optional thin circle inside. */
export function Disc({ face, inner }: { face: SealFace; inner?: "line" | "dash" | "fill" }) {
  return (
    <>
      <circle cx="80" cy="80" r="72" className={`st-seal-face-${face}`} />
      {inner === "line" ? <circle cx="80" cy="80" r="42" className="st-seal-inner" /> : null}
      {inner === "dash" ? <circle cx="80" cy="80" r="56" className="st-seal-dash" /> : null}
    </>
  )
}

/**
 * The text around the seal. The phrase is repeated as many times as fits, then stretched to close
 * the circle exactly, so a longer or shorter translation still meets itself.
 */
export function Ring({ text, spin = true }: { text: string; spin?: boolean }) {
  const id = useId()
  const fits = Math.max(1, Math.floor(46 / (text.length + 3)))
  const line = `${text} · `.repeat(fits)
  return (
    <>
      <defs>
        <path id={id} d="M80 80 m-56 0 a56 56 0 1 1 112 0 a56 56 0 1 1 -112 0" />
      </defs>
      <g className={spin ? "st-seal-ring st-seal-spin" : "st-seal-ring"}>
        <text fontSize="11" className="st-seal-ring-text">
          <textPath href={`#${id}`} textLength="350" lengthAdjust="spacing">
            {line.toUpperCase()}
          </textPath>
        </text>
      </g>
    </>
  )
}
