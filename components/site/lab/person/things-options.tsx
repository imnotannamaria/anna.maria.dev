"use client"

import { BackpackIcon, PauseIcon, PlayIcon } from "@phosphor-icons/react"
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useReducedMotion,
  type Variants,
} from "motion/react"
import { useTranslations } from "next-intl"
import Image, { type StaticImageData } from "next/image"
import { useRef, useState } from "react"
import { Tile } from "@/components/site/tile"
import airpods from "@/components/site/person/objects/airpods.png"
import cup from "@/components/site/person/objects/cup.png"
import guitar from "@/components/site/person/objects/guitar.png"
import mac from "@/components/site/person/objects/mac.png"
import "./things-options.css"

type Thing = { id: "airpods" | "cup" | "mac" | "guitar"; brand?: string; img: StaticImageData }
const THINGS: Thing[] = [
  { id: "mac", brand: "MacBook Pro", img: mac },
  { id: "airpods", brand: "AirPods Pro 3", img: airpods },
  { id: "cup", img: cup },
  { id: "guitar", img: guitar },
]

function useThings() {
  const t = useTranslations("person.things")
  return {
    t,
    things: THINGS.map((item) => ({
      ...item,
      name: item.brand ?? t(item.id === "cup" ? "cupName" : "guitarName"),
      tagline: t(item.id),
    })),
  }
}

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const

/* ------------------------------------------------------------------ A: stories */

export function ThingsStories() {
  const { t, things } = useThings()
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [held, setHeld] = useState(false)
  const [stopped, setStopped] = useState(false)
  // reduced motion: the bars do not run (the global reset would end them at once, and the
  // stories would spin), so the arrows and the halves are how it moves
  const paused = held || stopped || Boolean(reduce)
  const go = (step: number) => {
    setDirection(step)
    setIndex((at) => (at + step + things.length) % things.length)
  }
  const thing = things[index] ?? things[0]!

  return (
    <Tile
      label={t("label")}
      icon={<BackpackIcon />}
      note={
        <button
          type="button"
          className="st-to-pause"
          aria-pressed={stopped}
          onClick={() => setStopped((was) => !was)}
        >
          {stopped ? <PlayIcon aria-hidden size={12} /> : <PauseIcon aria-hidden size={12} />}
          {stopped ? "play" : "pause"}
        </button>
      }
    >
      <div
        className="st-to-stories"
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        {/* the bars: the one running is a CSS animation, and its end is what moves on, so a
            pause is only `animation-play-state` and there is no timer to keep in step */}
        <ol className="st-to-bars" aria-hidden>
          {things.map((item, i) => (
            <li key={item.id} data-state={i < index ? "done" : i === index ? "now" : "next"}>
              {i === index ? (
                <span key={index} data-paused={paused || undefined} onAnimationEnd={() => go(1)} />
              ) : null}
            </li>
          ))}
        </ol>

        <div className="st-to-stage">
          <span className="st-to-floor" aria-hidden />
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            <motion.span
              key={thing.id}
              custom={direction}
              className="st-to-object"
              initial={
                reduce
                  ? { opacity: 0 }
                  : { opacity: 0, x: 90 * direction, rotate: 10 * direction, scale: 0.9 }
              }
              animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
              exit={
                reduce
                  ? { opacity: 0 }
                  : { opacity: 0, x: -90 * direction, rotate: -10 * direction, scale: 0.9 }
              }
              transition={reduce ? { duration: 0 } : SPRING}
            >
              <Image src={thing.img} alt="" fill sizes="280px" />
            </motion.span>
          </AnimatePresence>
          <button type="button" className="st-to-half" data-side="prev" onClick={() => go(-1)}>
            <span className="sr-only">Previous thing</span>
          </button>
          <button type="button" className="st-to-half" data-side="next" onClick={() => go(1)}>
            <span className="sr-only">Next thing</span>
          </button>
        </div>

        <div className="st-to-words" aria-live="polite">
          <span className="st-to-count text-mono-xs font-mono">
            {String(index + 1).padStart(2, "0")} / {String(things.length).padStart(2, "0")}
          </span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={thing.id}
              className="m-0 flex flex-col"
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              <span className="text-heading-lg font-serif text-[var(--fg-primary)]">
                {thing.name}
              </span>
              <span className="text-body-md font-sans text-[var(--fg-secondary)]">
                {thing.tagline}
              </span>
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </Tile>
  )
}

/* ------------------------------------------------------------------ B: the tray */

const STEP = (Math.PI * 2) / THINGS.length

export function ThingsOrbit() {
  const { t, things } = useThings()
  const reduce = useReducedMotion()
  const items = useRef<(HTMLButtonElement | null)[]>([])
  const angle = useRef(0)
  const target = useRef<number | null>(null)
  const resumeAt = useRef(0)
  const hovering = useRef(false)
  const [front, setFront] = useState(0)
  const shown = useRef(0)

  const place = () => {
    let nearest = 0
    let best = -2
    items.current.forEach((item, i) => {
      if (!item) return
      const a = angle.current + i * STEP
      const depth = Math.cos(a) // 1 in front, -1 at the back
      const near = (depth + 1) / 2
      const x = Math.sin(a) * 40 // % of the stage
      // the back of the tray is further up the card, as on a table seen from above
      const lift = (1 - near) * -46
      item.style.transform = `translate(calc(-50% + ${x.toFixed(2)}cqi), ${lift.toFixed(1)}px) scale(${(0.55 + near * 0.5).toFixed(3)})`
      item.style.zIndex = String(Math.round(near * 10))
      item.style.filter = `brightness(${(0.45 + near * 0.55).toFixed(2)}) saturate(${(0.5 + near * 0.5).toFixed(2)})`
      if (depth > best) {
        best = depth
        nearest = i
      }
    })
    if (nearest !== shown.current) {
      shown.current = nearest
      setFront(nearest)
    }
  }

  useAnimationFrame((time, delta) => {
    if (target.current !== null) {
      const gap = target.current - angle.current
      angle.current += reduce ? gap : gap * Math.min(1, delta / 90)
      if (Math.abs(gap) < 0.002) {
        angle.current = target.current
        target.current = null
        resumeAt.current = time + 2600
      }
    } else if (!reduce && !hovering.current && time > resumeAt.current) {
      angle.current -= delta * 0.0004
    }
    place()
  })

  const bring = (i: number) => {
    const turns = Math.round((angle.current + i * STEP) / (Math.PI * 2))
    target.current = turns * Math.PI * 2 - i * STEP
  }
  const thing = things[front] ?? things[0]!

  return (
    <Tile label={t("label")} icon={<BackpackIcon />} note="click one to bring it round">
      <div
        className="st-to-orbit"
        onPointerEnter={() => (hovering.current = true)}
        onPointerLeave={() => (hovering.current = false)}
      >
        <span className="st-to-tray" aria-hidden />
        {things.map((item, i) => (
          <button
            key={item.id}
            ref={(el) => {
              items.current[i] = el
            }}
            type="button"
            className="st-to-orbiter focus-ring"
            aria-label={`${item.name}: ${item.tagline}`}
            aria-current={i === front || undefined}
            onClick={() => bring(i)}
            onFocus={() => bring(i)}
          >
            <Image src={item.img} alt="" fill sizes="200px" />
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={thing.id}
          className="st-to-orbit-words m-0"
          initial={reduce ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <span className="text-heading-md font-serif text-[var(--fg-primary)]">{thing.name}</span>
          <span className="text-body-md font-sans text-[var(--fg-secondary)]">{thing.tagline}</span>
        </motion.p>
      </AnimatePresence>
    </Tile>
  )
}

/* ------------------------------------------------------------------ C: knolling */

const MAT: Variants = { hidden: {}, shown: { transition: { staggerChildren: 0.12 } } }
const DROP: Variants = {
  hidden: (tilt: number) => ({ opacity: 0, y: -40, rotate: tilt }),
  shown: {
    opacity: 1,
    y: 0,
    rotate: 0,
    transition: { type: "spring", stiffness: 320, damping: 22 },
  },
}
const TILTS = [-9, 7, -5, 8]

export function ThingsKnoll() {
  const { t, things } = useThings()
  const reduce = useReducedMotion()
  return (
    <Tile label={t("label")} icon={<BackpackIcon />} note="laid out, the way I keep them">
      <motion.ol
        className="st-to-mat"
        variants={MAT}
        initial={reduce ? false : "hidden"}
        whileInView="shown"
        viewport={{ once: true, amount: 0.3 }}
      >
        {things.map((item, i) => (
          <motion.li
            key={item.id}
            className="st-to-knolled"
            data-thing={item.id}
            custom={TILTS[i]}
            variants={DROP}
          >
            <span className="st-to-knolled-img">
              <Image src={item.img} alt="" fill sizes="220px" />
            </span>
            <span className="st-to-lead" aria-hidden />
            <span className="st-to-tag">
              <span className="text-mono-xs font-mono text-[var(--fg-brand-text)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-mono-sm font-mono text-[var(--fg-primary)]">{item.name}</span>
              <span className="text-body-md font-sans text-[var(--fg-muted)]">{item.tagline}</span>
            </span>
          </motion.li>
        ))}
      </motion.ol>
    </Tile>
  )
}
