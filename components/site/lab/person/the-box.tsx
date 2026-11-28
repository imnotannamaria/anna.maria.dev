"use client"

import { HandGrabbingIcon, XIcon } from "@phosphor-icons/react"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  type Variants,
} from "motion/react"
import { useTranslations } from "next-intl"
import Image from "next/image"
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { pet } from "@/components/site/abimaela/abimaela"
import { Hint } from "@/components/site/hint"
import { Polaroid } from "@/components/site/polaroid"
import { ROLLS } from "@/components/site/person/rolls"
import airpods from "@/components/site/person/objects/airpods.png"
import cup from "@/components/site/person/objects/cup.png"
import guitar from "@/components/site/person/objects/guitar.png"
import mac from "@/components/site/person/objects/mac.png"
import beach from "@/components/site/person/photos/beach.jpg"
import type { SkyReading } from "./sky-data"
import { ART, Vinyl } from "./stickers-options"
import "./the-box.css"

type Thing = {
  id: string
  /** where it lies on the floor of the box, in % of the floor, and how it is turned */
  x: number
  y: number
  turn: number
  /** what it is, when picked up */
  title: string
  line?: string
  body: ReactNode
}

const BOX: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.06, delayChildren: 0.15 } },
}
const FALL: Variants = {
  hidden: { opacity: 0, y: -90, scale: 1.12 },
  shown: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
}

function Item({
  thing,
  floor,
  front,
  onGrab,
  onPick,
}: {
  thing: Thing
  floor: RefObject<HTMLDivElement | null>
  front: number
  onGrab: () => void
  onPick: () => void
}) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const dragged = useRef(false)
  return (
    <motion.div
      className="st-bx-spot"
      variants={FALL}
      style={{ left: `${thing.x}%`, top: `${thing.y}%`, zIndex: front }}
    >
      <motion.button
        type="button"
        className="st-bx-item focus-ring"
        aria-label={`${thing.title}. Pick it up.`}
        drag
        dragConstraints={floor}
        dragMomentum={false}
        dragElastic={0.05}
        whileDrag={{ scale: 1.07, rotate: thing.turn * 0.4 }}
        onPointerDown={() => {
          dragged.current = false
          onGrab()
        }}
        onDragStart={() => (dragged.current = true)}
        onDragEnd={() => pet.notify("sticker")}
        onClick={() => {
          // a drag ends in a click too: only a click that did not move picks the thing up
          if (!dragged.current) onPick()
        }}
        style={{ x, y, rotate: thing.turn }}
      >
        {thing.body}
      </motion.button>
    </motion.div>
  )
}

export function TheBox({ reading }: { reading: SkyReading | null }) {
  const t = useTranslations("person")
  const things = useTranslations("person.things")
  const stickers = useTranslations("person.stickers")
  const reduce = useReducedMotion()
  const floor = useRef<HTMLDivElement>(null)
  const top = useRef(10)
  const [order, setOrder] = useState<Record<string, number>>({})
  const [picked, setPicked] = useState<Thing | null>(null)

  useEffect(() => {
    if (!picked) return
    const close = (event: KeyboardEvent) => event.key === "Escape" && setPicked(null)
    window.addEventListener("keydown", close)
    return () => window.removeEventListener("keydown", close)
  }, [picked])

  const photo = (roll: keyof typeof ROLLS, i: number, className: string) => {
    const shot = ROLLS[roll][i]!
    return (
      <Polaroid
        src={shot.src}
        emoji={shot.emoji}
        caption={t(`captions.${shot.alt}`)}
        sizes="200px"
        className={className}
      />
    )
  }
  const object = (src: typeof mac, width: number, className = "") => (
    <Image
      src={src}
      alt=""
      width={width}
      sizes={`${width * 2}px`}
      draggable={false}
      className={`st-bx-object ${className}`}
    />
  )
  const sticker = (id: (typeof ART)[number]["id"]) => (
    <Vinyl art={ART.find((art) => art.id === id)!} />
  )

  const ITEMS: Thing[] = [
    {
      id: "note",
      x: 3,
      y: 5,
      turn: -4,
      title: "A note",
      line: t("bio"),
      body: (
        <span className="st-bx-note font-serif">
          {t("bio")}
          <span className="text-mono-xs font-mono">anna</span>
        </span>
      ),
    },
    {
      id: "selfie",
      x: 27,
      y: 3,
      turn: -8,
      title: t("captions.selfie"),
      line: t("photos.selfie"),
      body: photo("anna", 0, "st-bx-polaroid"),
    },
    {
      id: "mac",
      x: 43,
      y: 10,
      turn: 4,
      title: "MacBook Pro",
      line: things("mac"),
      body: object(mac, 290),
    },
    {
      id: "me",
      x: 83,
      y: 4,
      turn: 6,
      title: "Anna Maria",
      body: (
        <span className="st-bx-face">
          <Image src="/images/avatar.png" alt="" width={104} height={104} draggable={false} />
        </span>
      ),
    },
    { id: "dany", x: 20, y: 32, turn: -6, title: stickers("dany"), body: sticker("dany") },
    {
      id: "abimaela",
      x: 3,
      y: 50,
      turn: 9,
      title: t("captions.abimaela"),
      line: t("photos.abimaela"),
      body: photo("abimaela", 0, "st-bx-polaroid"),
    },
    {
      id: "airpods",
      x: 24,
      y: 62,
      turn: -14,
      title: "AirPods Pro 3",
      line: things("airpods"),
      body: object(airpods, 86),
    },
    {
      id: "ticket",
      x: 35,
      y: 76,
      turn: 5,
      title: t("playlist.label"),
      line: "On the page it plays. In the box it is a ticket.",
      body: (
        <span className="st-bx-ticket font-mono">
          <span className="text-mono-xs">admit one</span>
          <span className="text-heading-md font-serif">{t("playlist.label")}</span>
          <span className="text-mono-xs">side A · play loud</span>
        </span>
      ),
    },
    { id: "pe", x: 56, y: 48, turn: 8, title: stickers("pe"), body: sticker("pe") },
    {
      id: "postcard",
      x: 61,
      y: 62,
      turn: -5,
      title: "Greetings from Pernambuco",
      line: reading
        ? `${reading.temperature}° there right now, feels like ${reading.feelsLike}°.`
        : "The weather did not answer.",
      body: (
        <span className="st-bx-postcard">
          <span className="st-bx-postcard-photo">
            <Image
              src={beach}
              alt=""
              fill
              sizes="220px"
              className="object-cover object-[50%_65%]"
            />
            <span className="text-heading-lg font-serif">
              {reading ? `${reading.temperature}°` : "--"}
            </span>
          </span>
          <span className="text-mono-xs font-mono">greetings from Pernambuco</span>
        </span>
      ),
    },
    {
      id: "cup",
      x: 87,
      y: 44,
      turn: 9,
      title: things("cupName"),
      line: things("cup"),
      body: object(cup, 62),
    },
    {
      id: "guitar",
      x: 72,
      y: 12,
      turn: -62,
      title: things("guitarName"),
      line: things("guitar"),
      body: object(guitar, 74),
    },
    {
      id: "lunch",
      x: 80,
      y: 68,
      turn: 12,
      title: t("captions.lunch"),
      line: t("photos.lunch"),
      body: photo("food", 0, "st-bx-polaroid st-bx-polaroid-sm"),
    },
    {
      id: "cherryColby",
      x: 47,
      y: 80,
      turn: -10,
      title: stickers("cherryColby"),
      body: sticker("cherryColby"),
    },
  ]

  return (
    <div className="st-bx">
      <p className="st-bx-scribble font-serif" aria-hidden>
        <svg viewBox="0 0 80 50">
          <path d="M74 6 C40 4 14 16 8 44" />
          <path d="M2 34 L8 45 L17 37" />
        </svg>
        rummage through the box to know more about me
      </p>
      <motion.div
        className="st-bx-box"
        variants={BOX}
        initial={reduce ? false : "hidden"}
        whileInView="shown"
        viewport={{ once: true, amount: 0.25 }}
      >
        <div ref={floor} className="st-bx-floor">
          {ITEMS.map((thing) => (
            <Item
              key={thing.id}
              thing={thing}
              floor={floor}
              front={order[thing.id] ?? 1}
              onGrab={() => {
                top.current += 1
                setOrder((before) => ({ ...before, [thing.id]: top.current }))
              }}
              onPick={() => setPicked(thing)}
            />
          ))}
        </div>

        <AnimatePresence>
          {picked ? (
            <motion.div
              key="picked"
              className="st-bx-hand"
              role="dialog"
              aria-label={picked.title}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPicked(null)}
              data-sound="off"
            >
              <motion.div
                className="st-bx-held"
                initial={reduce ? false : { scale: 0.6, rotate: -8, y: 40 }}
                animate={{ scale: 1, rotate: 0, y: 0 }}
                exit={reduce ? { opacity: 0 } : { scale: 0.7, y: 30, opacity: 0 }}
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                onClick={(event) => event.stopPropagation()}
                data-sound="off"
              >
                <div className="st-bx-held-thing">{picked.body}</div>
                <div className="st-bx-held-words">
                  <p className="text-heading-lg m-0 font-serif text-[var(--fg-primary)]">
                    {picked.title}
                  </p>
                  {picked.line ? (
                    <p className="text-body-md m-0 font-sans text-[var(--fg-secondary)]">
                      {picked.line}
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  className="st-bx-drop focus-ring"
                  onClick={() => setPicked(null)}
                  autoFocus
                >
                  <XIcon aria-hidden size={14} /> put it back
                </button>
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.div>
      <Hint icon={<HandGrabbingIcon aria-hidden size={13} />} className="self-center">
        drag things around the box, click one to pick it up
      </Hint>
    </div>
  )
}
