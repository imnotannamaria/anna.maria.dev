"use client"

import { useTranslations } from "next-intl"
import {
  BackpackIcon,
  CaretLeftIcon,
  CaretRightIcon,
  PauseIcon,
  PlayIcon,
} from "@phosphor-icons/react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import Image, { type StaticImageData } from "next/image"
import { useEffect, useState, type CSSProperties } from "react"
import { Tile } from "@/components/site/tile"
import airpods from "@/components/site/person/objects/airpods.png"
import cup from "@/components/site/person/objects/cup.png"
import mac from "@/components/site/person/objects/mac.png"
import guitar from "@/components/site/person/objects/guitar.png"
import "./things.css"

/** `id` is the key of the thing's line in the messages. A brand's name stays as it is. */
const THINGS: { id: "airpods" | "cup" | "mac" | "guitar"; brand?: string; img: StaticImageData }[] =
  [
    { id: "mac", brand: "MacBook Pro", img: mac },
    { id: "airpods", brand: "AirPods Pro 3", img: airpods },
    { id: "cup", img: cup },
    { id: "guitar", img: guitar },
  ]

/** How long each thing stays up. */
const STAY = 4500

/**
 * The everyday things as a carousel that turns on its own, like a camera roll: the thing large
 * on one side; on the other its number, its name, its line, and the four as thumbnails to jump
 * to. A timer turns it, so it turns whatever the motion settings (with reduced motion it only
 * fades). It keeps turning under the pointer, which is where people look from, and stops while
 * the keyboard is inside it or after the pause button. The dots in the head are the pages; the
 * current one is a pill that fills with the timer.
 *
 * Its classes are `st-tc-`: `st-roll` is the camera rolls', on the same page.
 */
export function Things() {
  const t = useTranslations("person.things")
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [stopped, setStopped] = useState(false)
  const [focused, setFocused] = useState(false)
  const paused = stopped || focused
  const things = THINGS.map((item) => ({
    ...item,
    name: item.brand ?? t(item.id === "cup" ? "cupName" : "guitarName"),
    tagline: t(item.id),
  }))
  const thing = things[index] ?? things[0]!
  const go = (to: number) => {
    const next = (to + things.length) % things.length
    setDirection(to >= index ? 1 : -1)
    setIndex(next)
  }

  useEffect(() => {
    if (paused) return
    const id = window.setTimeout(() => {
      setDirection(1)
      setIndex((at) => (at + 1) % THINGS.length)
    }, STAY)
    return () => window.clearTimeout(id)
  }, [index, paused])

  return (
    <Tile
      label={t("label")}
      icon={<BackpackIcon />}
      note={
        <span className="st-tc-dots">
          {things.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className="st-tc-dot focus-ring"
              aria-label={t("show", { name: item.name })}
              aria-current={i === index || undefined}
              onClick={() => go(i)}
            >
              {i === index ? (
                <span
                  key={index}
                  className="st-tc-fill"
                  data-paused={paused || undefined}
                  style={{ "--stay": `${STAY}ms` } as CSSProperties}
                />
              ) : null}
            </button>
          ))}
        </span>
      }
    >
      <div
        className="st-tc"
        onFocus={(event) => {
          if (event.target.matches(":focus-visible")) setFocused(true)
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
        }}
      >
        <div className="st-tc-grid">
          <div className="st-tc-stage">
            <span className="st-tc-glow" aria-hidden />
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={thing.id}
                className="st-tc-thing"
                data-thing={thing.id}
                initial={
                  reduce ? { opacity: 0 } : { opacity: 0, x: 60 * direction, rotate: 6 * direction }
                }
                animate={{ opacity: 1, x: 0, rotate: 0 }}
                exit={
                  reduce
                    ? { opacity: 0 }
                    : { opacity: 0, x: -60 * direction, rotate: -6 * direction }
                }
                transition={
                  reduce ? { duration: 0.2 } : { type: "spring", stiffness: 220, damping: 26 }
                }
              >
                <span className="st-tc-lift">
                  <Image src={thing.img} alt="" fill sizes="(min-width: 940px) 320px, 70vw" />
                </span>
              </motion.span>
            </AnimatePresence>
            <span className="st-tc-floor" aria-hidden />

            <button
              type="button"
              className="st-tc-arrow focus-ring"
              data-side="prev"
              aria-label={t("previous")}
              onClick={() => go(index - 1)}
            >
              <CaretLeftIcon aria-hidden size={16} weight="bold" />
            </button>
            <button
              type="button"
              className="st-tc-arrow focus-ring"
              data-side="next"
              aria-label={t("next")}
              onClick={() => go(index + 1)}
            >
              <CaretRightIcon aria-hidden size={16} weight="bold" />
            </button>

            <span className="st-tc-badge text-mono-xs font-mono">
              <span aria-hidden>
                {String(index + 1).padStart(2, "0")} / {String(things.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                className="st-tc-pause focus-ring"
                aria-pressed={stopped}
                aria-label={stopped ? t("play") : t("pause")}
                onClick={() => setStopped((was) => !was)}
              >
                {stopped ? (
                  <PlayIcon aria-hidden size={11} weight="fill" />
                ) : (
                  <PauseIcon aria-hidden size={11} weight="fill" />
                )}
              </button>
            </span>
          </div>

          <div className="st-tc-side">
            <div className="st-tc-words" aria-live={paused ? "polite" : "off"}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={thing.id}
                  className="flex flex-col gap-2"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="st-tc-no text-display-md font-serif" aria-hidden>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="text-heading-lg m-0 font-serif text-[var(--fg-primary)]">
                    {thing.name}
                  </p>
                  <p className="text-body-md m-0 font-sans text-[var(--fg-secondary)]">
                    {thing.tagline}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <ul className="st-tc-thumbs">
              {things.map((item, i) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="st-tc-thumb focus-ring"
                    aria-label={t("show", { name: item.name })}
                    aria-current={i === index || undefined}
                    onClick={() => go(i)}
                  >
                    <Image src={item.img} alt="" fill sizes="96px" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Tile>
  )
}
