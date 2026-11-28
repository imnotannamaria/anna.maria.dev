"use client"

import { useTranslations } from "next-intl"
import { BackpackIcon } from "@phosphor-icons/react"
import { motion, useReducedMotion, type Variants } from "motion/react"
import Image, { type StaticImageData } from "next/image"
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
 * They drop into place, one by one, the first time the mat is seen; the trigger is the mat, which
 * has a box of its own, and the things follow through variants.
 */
export function Things() {
  const t = useTranslations("person.things")
  const reduce = useReducedMotion()
  const things = THINGS.map((item) => ({
    ...item,
    name: item.brand ?? t(item.id === "cup" ? "cupName" : "guitarName"),
    tagline: t(item.id),
  }))

  return (
    <Tile label={t("label")} icon={<BackpackIcon />} note={t("note")}>
      <div className="st-knoll">
        <motion.ol
          className="st-mat"
          variants={MAT}
          initial={reduce ? false : "hidden"}
          whileInView="shown"
          viewport={{ once: true, amount: 0.3 }}
        >
          {things.map((item, i) => (
            <li key={item.id} className="st-mat-cell">
              <span className="st-mat-no text-mono-xs font-mono" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              <motion.span
                className="st-mat-thing"
                data-thing={item.id}
                custom={TILTS[i]}
                variants={DROP}
              >
                <Image src={item.img} alt="" fill sizes="240px" />
              </motion.span>
              <span className="st-mat-label">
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
