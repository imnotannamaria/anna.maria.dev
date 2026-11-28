"use client"

import { useTranslations } from "next-intl"
import { BackpackIcon } from "@phosphor-icons/react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import Image, { type StaticImageData } from "next/image"
import { useState } from "react"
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

/**
 * The everyday things as a carousel that turns on its own: one at a time, the thing on its mat on
 * one side and what it is on the other. The dots in the head are the pages; the one showing is a
 * pill that fills while the thing is up, and its end is what turns to the next, so pausing is
 * only stopping that fill. It pauses under the pointer or the keyboard, and does not turn by
 * itself at all for someone who asked for reduced motion: the dots are how it moves then.
 */
export function Things() {
  const t = useTranslations("person.things")
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [held, setHeld] = useState(false)
  const things = THINGS.map((item) => ({
    ...item,
    name: item.brand ?? t(item.id === "cup" ? "cupName" : "guitarName"),
    tagline: t(item.id),
  }))
  const thing = things[index] ?? things[0]!
  const turn = () => setIndex((at) => (at + 1) % things.length)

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
              onClick={() => setIndex(i)}
            >
              {i === index && !reduce ? (
                <span
                  key={index}
                  className="st-roll-fill"
                  data-held={held || undefined}
                  onAnimationEnd={turn}
                />
              ) : null}
            </button>
          ))}
        </span>
      }
    >
      <div
        className="st-roll"
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        <div className="st-roll-grid">
          <div className="st-roll-photo">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={thing.id}
                className="st-roll-thing"
                data-thing={thing.id}
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: 48, scale: 0.94 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: -48, scale: 0.94 }}
                transition={
                  reduce ? { duration: 0.15 } : { type: "spring", stiffness: 260, damping: 28 }
                }
              >
                <Image src={thing.img} alt="" fill sizes="(min-width: 940px) 300px, 60vw" />
              </motion.span>
            </AnimatePresence>
          </div>

          <div className="st-roll-words" aria-live="polite">
            <span className="st-roll-count text-mono-xs font-mono" aria-hidden>
              {String(index + 1).padStart(2, "0")} / {String(things.length).padStart(2, "0")}
            </span>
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
