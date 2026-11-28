"use client"

import { ArrowCounterClockwiseIcon, StickerIcon } from "@phosphor-icons/react"
import { AnimatePresence, motion, useMotionValue, useReducedMotion } from "motion/react"
import { useTranslations } from "next-intl"
import Image, { type StaticImageData } from "next/image"
import {
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
} from "react"
import { pet } from "@/components/site/abimaela/abimaela"
import { SiteSeal } from "@/components/site/seal/seals"
import { STICKER } from "@/components/site/sticker"
import { Tile } from "@/components/site/tile"
import bosco from "@/components/site/person/stickers/bosco.png"
import cherry from "@/components/site/person/stickers/cherry.png"
import dany from "@/components/site/person/stickers/dany.png"
import galadriel from "@/components/site/person/stickers/galadriel.png"
import pernambuco from "@/components/site/person/stickers/pernambuco.png"
import "./stickers-options.css"

type Id = "pe" | "galadriel" | "dany" | "bosco" | "cherry" | "cherryColby"
export type Art = { id: Id; src?: StaticImageData; width: number; flag?: boolean }

/** The same six as today, with the picture itself so its outline can mask the shine. */
export const ART: Art[] = [
  { id: "pe", src: pernambuco, width: 84, flag: true },
  { id: "galadriel", src: galadriel, width: 92 },
  { id: "dany", src: dany, width: 92 },
  { id: "bosco", src: bosco, width: 92 },
  { id: "cherry", src: cherry, width: 92 },
  { id: "cherryColby", width: 84 },
]

/** The picture, cut out (or on its white backing, for the flag), with a layer of gloss on top. */
export function Vinyl({ art, gloss = "st-so-gloss" }: { art: Art; gloss?: string }) {
  if (!art.src) {
    return (
      <span className="st-so-vinyl" data-round>
        <SiteSeal id="cherry" still size={art.width} />
        <span className={gloss} data-round aria-hidden />
      </span>
    )
  }
  return (
    <span className={STICKER} data-diecut={art.flag ? undefined : true}>
      <span className="st-so-vinyl">
        <Image
          src={art.src}
          alt=""
          width={art.width}
          sizes={`${art.width}px`}
          draggable={false}
          className={art.flag ? "rounded-[8px]" : undefined}
        />
        <span
          className={gloss}
          aria-hidden
          data-flag={art.flag || undefined}
          style={{ "--mask": `url(${art.src.src})` } as CSSProperties}
        />
      </span>
    </span>
  )
}

/* ------------------------------------------------------------------ A: the lid */

const LID_SPOTS: Record<Id, { x: string; y: string; tilt: number }> = {
  pe: { x: "8%", y: "10%", tilt: -8 },
  galadriel: { x: "62%", y: "6%", tilt: 6 },
  dany: { x: "34%", y: "34%", tilt: -4 },
  bosco: { x: "6%", y: "56%", tilt: 5 },
  cherry: { x: "66%", y: "52%", tilt: -6 },
  cherryColby: { x: "38%", y: "68%", tilt: 9 },
}

function LidSticker({
  art,
  caption,
  bounds,
  front,
  onGrab,
}: {
  art: Art
  caption: string
  bounds: RefObject<HTMLDivElement | null>
  front: number
  onGrab: () => void
}) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const spot = LID_SPOTS[art.id]
  return (
    <motion.button
      type="button"
      aria-label={`Sticker: ${caption}. Drag it.`}
      drag
      dragConstraints={bounds}
      dragMomentum={false}
      dragElastic={0.08}
      whileDrag={{ scale: 1.1, rotate: 0 }}
      onPointerDown={onGrab}
      onDragEnd={() => pet.notify("sticker")}
      className="st-so-lid-item focus-ring"
      style={{ x, y, left: spot.x, top: spot.y, zIndex: front, rotate: spot.tilt }}
    >
      <Vinyl art={art} />
      <span className="st-so-lid-caption text-body-md font-serif">{caption}</span>
    </motion.button>
  )
}

export function StickerLid() {
  const t = useTranslations("person.stickers")
  const lid = useRef<HTMLDivElement>(null)
  const [order, setOrder] = useState<Partial<Record<Id, number>>>({})
  const top = useRef(1)
  return (
    <Tile label={t("label")} icon={<StickerIcon />} note={t("note")}>
      <div ref={lid} className="st-so-lid">
        <span className="st-so-lid-mark" aria-hidden />
        <span className="st-so-lid-hinge" aria-hidden />
        {ART.map((art) => (
          <LidSticker
            key={art.id}
            art={art}
            caption={t(art.id)}
            bounds={lid}
            front={order[art.id] ?? 1}
            onGrab={() => {
              top.current += 1
              setOrder((before) => ({ ...before, [art.id]: top.current }))
            }}
          />
        ))}
      </div>
    </Tile>
  )
}

/* ------------------------------------------------------------------ B: holo sheet */

function HoloSticker({ art, caption, n }: { art: Art; caption: string; n: number }) {
  const reduce = useReducedMotion()
  const [flipped, setFlipped] = useState(false)
  const card = useRef<HTMLButtonElement>(null)

  // the tilt and the light follow the pointer through custom properties: no render per move
  const follow = (event: PointerEvent<HTMLButtonElement>) => {
    if (reduce || !card.current) return
    const box = card.current.getBoundingClientRect()
    const px = (event.clientX - box.left) / box.width
    const py = (event.clientY - box.top) / box.height
    card.current.style.setProperty("--px", px.toFixed(3))
    card.current.style.setProperty("--py", py.toFixed(3))
  }
  const rest = () => {
    card.current?.style.setProperty("--px", "0.5")
    card.current?.style.setProperty("--py", "0.5")
  }

  return (
    <li className="st-so-slot">
      <button
        ref={card}
        type="button"
        className="st-so-holo focus-ring"
        aria-pressed={flipped}
        aria-label={`${caption}. ${flipped ? "Turn it back." : "Turn it over."}`}
        data-flipped={flipped || undefined}
        onPointerMove={follow}
        onPointerLeave={rest}
        onClick={() => setFlipped((was) => !was)}
      >
        <span className="st-so-holo-turn">
          <span className="st-so-holo-face">
            <Vinyl art={art} gloss="st-so-foil" />
          </span>
          <span className="st-so-holo-back">
            <span className="text-mono-xs st-so-holo-no font-mono">
              nº {String(n).padStart(2, "0")} / 06
            </span>
            <span className="text-heading-md font-serif">{caption}</span>
            <span className="text-mono-xs font-mono text-[var(--fg-muted)]">peel here ↗</span>
          </span>
        </span>
      </button>
    </li>
  )
}

export function StickerHolo() {
  const t = useTranslations("person.stickers")
  return (
    <Tile label={t("label")} icon={<StickerIcon />} note="tilt them, click to turn">
      <div className="st-so-sheet">
        <p className="st-so-sheet-head text-mono-xs font-mono">
          <span>holo series</span>
          <span>anna maria · 06</span>
        </p>
        <ul className="st-so-sheet-grid">
          {ART.map((art, i) => (
            <HoloSticker key={art.id} art={art} caption={t(art.id)} n={i + 1} />
          ))}
        </ul>
      </div>
    </Tile>
  )
}

/* ------------------------------------------------------------------ C: slap */

type Slapped = { key: number; art: Art; x: number; y: number; tilt: number }
const MAX = 16

export function StickerSlap() {
  const t = useTranslations("person.stickers")
  const reduce = useReducedMotion()
  const [wall, setWall] = useState<Slapped[]>([])
  const next = useRef(0)

  const slap = (event: MouseEvent<HTMLButtonElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    // a keyboard click has no position: the sticker lands somewhere on the wall
    const fromKeys = event.detail === 0
    const x = fromKeys ? 15 + Math.random() * 70 : ((event.clientX - box.left) / box.width) * 100
    const y = fromKeys ? 15 + Math.random() * 70 : ((event.clientY - box.top) / box.height) * 100
    const art = ART[next.current % ART.length] as Art
    next.current += 1
    setWall((before) => [
      ...before.slice(-(MAX - 1)),
      { key: next.current, art, x, y, tilt: Math.round(Math.random() * 30 - 15) },
    ])
    pet.notify("sticker")
  }
  const last = wall.at(-1)

  return (
    <Tile
      label={t("label")}
      icon={<StickerIcon />}
      note={
        wall.length ? (
          <button type="button" className="st-so-peel" onClick={() => setWall([])}>
            <ArrowCounterClockwiseIcon aria-hidden size={12} /> peel them all
          </button>
        ) : (
          "click to stick"
        )
      }
    >
      <div className="st-so-wall">
        <button type="button" className="st-so-wall-hit focus-ring" onClick={slap}>
          <span className="sr-only">Stick the next sticker on the wall</span>
        </button>
        <AnimatePresence>
          {wall.length === 0 ? (
            <motion.p
              key="empty"
              className="st-so-wall-empty text-heading-md font-serif"
              exit={{ opacity: 0, scale: 0.96 }}
            >
              this wall is begging for stickers.
              <span className="text-mono-xs font-mono">click anywhere</span>
            </motion.p>
          ) : null}
        </AnimatePresence>
        <AnimatePresence>
          {wall.map((item) => (
            <motion.span
              key={item.key}
              className="st-so-slapped"
              style={{ left: `${item.x}%`, top: `${item.y}%` }}
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.9, rotate: item.tilt - 18 }}
              animate={
                reduce
                  ? { opacity: 1, rotate: item.tilt }
                  : { opacity: 1, scale: [1.9, 0.88, 1.04, 1], rotate: item.tilt }
              }
              exit={{ opacity: 0, scale: 0.8, y: 12, transition: { duration: 0.25 } }}
              transition={{ duration: reduce ? 0 : 0.42, times: [0, 0.45, 0.75, 1] }}
            >
              <Vinyl art={item.art} />
            </motion.span>
          ))}
        </AnimatePresence>
        <p className="st-so-wall-said text-mono-xs font-mono" aria-live="polite">
          {last ? t(last.art.id) : ""}
        </p>
      </div>
    </Tile>
  )
}
