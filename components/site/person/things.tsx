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
 * The everyday things as a carousel that turns on its own, like a camera roll: the thing on its
 * mat on one side, what it is on the other. A timer turns it, so it turns whatever the motion
 * settings (with reduced motion it only fades). It keeps turning under the pointer, which is
 * where people look from, and stops while the keyboard is inside it or after the pause button.
 * The dots in the head are the pages; the current one is a pill that fills with the timer.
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
  const go = (to: number, step: number) => {
    setDirection(step)
    setIndex((to + things.length) % things.length)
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
        <span className="st-roll-dots">
          {things.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className="st-roll-dot focus-ring"
              aria-label={t("show", { name: item.name })}
              aria-current={i === index || undefined}
              onClick={() => go(i, i >= index ? 1 : -1)}
            >
              {i === index ? (
                <span
                  key={index}
                  className="st-roll-fill"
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
        className="st-roll"
        onFocus={(event) => {
          if (event.target.matches(":focus-visible")) setFocused(true)
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
        }}
      >
        <div className="st-roll-grid">
          <div className="st-roll-photo">
            <AnimatePresence initial={false} mode="popLayout" custom={direction}>
              <motion.span
                key={thing.id}
                className="st-roll-thing"
                data-thing={thing.id}
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: 56 * direction, scale: 0.92 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: -56 * direction, scale: 0.92 }}
                transition={
                  reduce ? { duration: 0.2 } : { type: "spring", stiffness: 240, damping: 28 }
                }
              >
                <span className="st-roll-lift">
                  <Image src={thing.img} alt="" fill sizes="(min-width: 940px) 300px, 60vw" />
                </span>
              </motion.span>
            </AnimatePresence>

            <button
              type="button"
              className="st-roll-arrow focus-ring"
              data-side="prev"
              aria-label={t("previous")}
              onClick={() => go(index - 1, -1)}
            >
              <CaretLeftIcon aria-hidden size={16} weight="bold" />
            </button>
            <button
              type="button"
              className="st-roll-arrow focus-ring"
              data-side="next"
              aria-label={t("next")}
              onClick={() => go(index + 1, 1)}
            >
              <CaretRightIcon aria-hidden size={16} weight="bold" />
            </button>

            <span className="st-roll-badge text-mono-xs font-mono">
              <span aria-hidden>
                {String(index + 1).padStart(2, "0")} / {String(things.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                className="st-roll-pause focus-ring"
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

          <div className="st-roll-words" aria-live={paused ? "polite" : "off"}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={thing.id}
                className="flex flex-col gap-2"
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
              >
                <p className="text-heading-lg m-0 font-serif text-[var(--fg-primary)]">
                  {thing.name}
                </p>
                <p className="text-body-md m-0 font-sans text-[var(--fg-secondary)]">
                  {thing.tagline}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </Tile>
  )
}
