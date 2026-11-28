"use client"

import { BackpackIcon } from "@phosphor-icons/react"
import { motion, useReducedMotion, type Variants } from "motion/react"
import { useTranslations } from "next-intl"
import Image, { type StaticImageData } from "next/image"
import { Tile } from "@/components/site/tile"
import airpods from "@/components/site/person/objects/airpods.png"
import cup from "@/components/site/person/objects/cup.png"
import guitar from "@/components/site/person/objects/guitar.png"
import mac from "@/components/site/person/objects/mac.png"
import "./things-options.css"

export type ThingId = "airpods" | "cup" | "mac" | "guitar"
export const THINGS: { id: ThingId; brand?: string; img: StaticImageData }[] = [
  { id: "mac", brand: "MacBook Pro", img: mac },
  { id: "airpods", brand: "AirPods Pro 3", img: airpods },
  { id: "cup", img: cup },
  { id: "guitar", img: guitar },
]

/** Each thing with its name (a brand's stays as it is) and its line, in the page's language. */
export function useThings() {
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

const MAT: Variants = { hidden: {}, shown: { transition: { staggerChildren: 0.1 } } }
const DROP: Variants = {
  hidden: (tilt: number) => ({ opacity: 0, y: -34, rotate: tilt }),
  shown: {
    opacity: 1,
    y: 0,
    rotate: 0,
    transition: { type: "spring", stiffness: 320, damping: 22 },
  },
}
const TILTS = [-9, 7, -5, 8]

/**
 * Knolling: the things laid out square on a cutting mat, each in a cell of the same size, its
 * number at the top, the thing in the middle, its name and line at the bottom on one shared line.
 * They drop into place, one by one, the first time the mat is seen.
 */
export function ThingsKnoll() {
  const { t, things } = useThings()
  const reduce = useReducedMotion()
  return (
    <Tile label={t("label")} icon={<BackpackIcon />} note="laid out square">
      <div className="st-to-wrap">
        <motion.ol
          className="st-to-mat"
          variants={MAT}
          initial={reduce ? false : "hidden"}
          whileInView="shown"
          viewport={{ once: true, amount: 0.3 }}
        >
          {things.map((item, i) => (
            <li key={item.id} className="st-to-cell">
              <span className="st-to-no text-mono-xs font-mono">
                {String(i + 1).padStart(2, "0")}
              </span>
              <motion.span
                className="st-to-thing"
                data-thing={item.id}
                custom={TILTS[i]}
                variants={DROP}
              >
                <Image src={item.img} alt="" fill sizes="240px" />
              </motion.span>
              <span className="st-to-label">
                <span className="text-mono-sm font-mono text-[var(--fg-primary)]">{item.name}</span>
                <span className="text-body-md font-sans text-[var(--fg-muted)]">
                  {item.tagline}
                </span>
              </span>
            </li>
          ))}
        </motion.ol>
      </div>
    </Tile>
  )
}
