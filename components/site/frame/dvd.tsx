"use client"

import { useReducedMotion } from "motion/react"
import { useTranslations } from "next-intl"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { SiteSeal } from "@/components/site/seal/seals"

/** The colours it takes, one per wall it hits: entrepta's primitives, the brand first. */
const COLOURS = [
  "var(--fg-brand)",
  "var(--rose-400)",
  "var(--amber-400)",
  "var(--emerald-400)",
  "var(--indigo-400)",
  "var(--violet-400)",
]
/** px per second, on each axis */
const SPEED = 150
/** two walls hit within this many ms of each other count as a corner */
const CORNER_MS = 90

/**
 * The loading screen as the DVD player's screensaver: the loading seal floats across the page
 * area, bounces off its edges and changes colour on every wall it hits. Hitting a corner exactly
 * is the moment everyone waits for, so it gets a "corner!" when it happens. The position is
 * written to the element every frame (no render per frame); with reduced motion it stays still in
 * the middle.
 */
export function DvdBounce() {
  const t = useTranslations("state")
  const reduce = useReducedMotion()
  const field = useRef<HTMLDivElement>(null)
  const seal = useRef<HTMLSpanElement>(null)
  const [colour, setColour] = useState(0)
  const [corner, setCorner] = useState(0)

  useEffect(() => {
    const box = field.current
    const el = seal.current
    if (!box || !el || reduce) return
    let x = Math.random() * Math.max(0, box.clientWidth - el.offsetWidth)
    let y = Math.random() * Math.max(0, box.clientHeight - el.offsetHeight)
    let vx = SPEED * (Math.random() < 0.5 ? -1 : 1)
    let vy = SPEED * (Math.random() < 0.5 ? -1 : 1)
    let lastX = -1e9
    let lastY = -1e9
    let before = performance.now()
    let frame = 0

    const step = (now: number) => {
      // a tab in the background pauses the frames: the seal picks up where it was
      const dt = Math.min(0.05, (now - before) / 1000)
      before = now
      const maxX = Math.max(0, box.clientWidth - el.offsetWidth)
      const maxY = Math.max(0, box.clientHeight - el.offsetHeight)
      x += vx * dt
      y += vy * dt
      let hit = false
      if (x <= 0 || x >= maxX) {
        x = Math.min(Math.max(x, 0), maxX)
        vx = -vx
        lastX = now
        hit = true
      }
      if (y <= 0 || y >= maxY) {
        y = Math.min(Math.max(y, 0), maxY)
        vy = -vy
        lastY = now
        hit = true
      }
      if (hit) {
        setColour((c) => (c + 1) % COLOURS.length)
        if (Math.abs(lastX - lastY) < CORNER_MS) setCorner((n) => n + 1)
      }
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [reduce])

  return (
    <div ref={field} className="st-dvd" data-still={reduce || undefined} aria-hidden>
      <span
        ref={seal}
        className="st-dvd-seal"
        style={{ "--dvd": COLOURS[colour] } as CSSProperties}
      >
        <SiteSeal id="loading" shine="none" />
        {corner ? (
          <span key={corner} className="st-dvd-corner text-mono-sm font-mono">
            {t("corner")}
          </span>
        ) : null}
      </span>
    </div>
  )
}
