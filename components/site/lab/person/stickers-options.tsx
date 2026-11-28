"use client"

import { StickerIcon } from "@phosphor-icons/react"
import { motion, useMotionValue } from "motion/react"
import { useTranslations } from "next-intl"
import Image, { type StaticImageData } from "next/image"
import { useRef, useState, type CSSProperties, type RefObject } from "react"
import { siApple } from "simple-icons"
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

export type StickerId = "pe" | "galadriel" | "dany" | "bosco" | "cherry" | "cherryColby"
export type Art = { id: StickerId; src?: StaticImageData; width: number; flag?: boolean }

/** The same six as today, with the picture itself so its outline can mask the shine. */
export const ART: Art[] = [
  { id: "pe", src: pernambuco, width: 84, flag: true },
  { id: "galadriel", src: galadriel, width: 88 },
  { id: "dany", src: dany, width: 88 },
  { id: "bosco", src: bosco, width: 88 },
  { id: "cherry", src: cherry, width: 88 },
  { id: "cherryColby", width: 84 },
]

/** The picture, cut out (or on its white backing, for the flag), with a streak of gloss on top. */
export function Vinyl({ art }: { art: Art }) {
  if (!art.src) {
    return (
      <span className="st-so-vinyl" data-round>
        <SiteSeal id="cherry" still size={art.width} />
        <span className="st-so-gloss" data-round aria-hidden />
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
          sizes={`${art.width * 2}px`}
          draggable={false}
          className={art.flag ? "rounded-[8px]" : undefined}
        />
        <span
          className="st-so-gloss"
          aria-hidden
          data-flag={art.flag || undefined}
          style={{ "--mask": `url(${art.src.src})` } as CSSProperties}
        />
      </span>
    </span>
  )
}

/* The lid of her MacBook, closed, seen from above: space black, the hinge at the back, the
   notch for a thumb at the front, the logo in the middle. The stickers sit around the logo, the
   way people leave it showing. */
const SPOTS: Record<StickerId, { x: string; y: string; tilt: number }> = {
  pe: { x: "6%", y: "10%", tilt: -8 },
  galadriel: { x: "70%", y: "8%", tilt: 7 },
  dany: { x: "8%", y: "52%", tilt: 4 },
  bosco: { x: "70%", y: "54%", tilt: -5 },
  cherry: { x: "38%", y: "62%", tilt: -3 },
  cherryColby: { x: "38%", y: "4%", tilt: 9 },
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
  const t = useTranslations("person.stickers")
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const spot = SPOTS[art.id]
  return (
    <motion.button
      type="button"
      aria-label={t("aria", { caption })}
      drag
      dragConstraints={bounds}
      dragMomentum={false}
      dragElastic={0.06}
      whileDrag={{ scale: 1.08, rotate: 0 }}
      onPointerDown={onGrab}
      onDragEnd={() => pet.notify("sticker")}
      className="st-so-lid-item focus-ring"
      style={{ x, y, left: spot.x, top: spot.y, zIndex: front, rotate: spot.tilt }}
    >
      <Vinyl art={art} />
      <span className="st-so-lid-caption text-mono-xs font-mono">{caption}</span>
    </motion.button>
  )
}

export function StickerLid() {
  const t = useTranslations("person.stickers")
  const lid = useRef<HTMLDivElement>(null)
  const [order, setOrder] = useState<Partial<Record<StickerId, number>>>({})
  const top = useRef(1)
  return (
    <Tile label={t("label")} icon={<StickerIcon />} note={t("note")}>
      <div className="st-so-desk">
        <div ref={lid} className="st-so-mac">
          <span className="st-so-mac-hinge" aria-hidden />
          <span className="st-so-mac-notch" aria-hidden />
          <svg className="st-so-mac-logo" viewBox="0 0 24 24" aria-hidden>
            <path d={siApple.path} />
          </svg>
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
      </div>
    </Tile>
  )
}
