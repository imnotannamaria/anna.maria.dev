"use client"

import { pet } from "@/components/site/abimaela/abimaela"
import { useTranslations } from "next-intl"
import { StickerIcon } from "@phosphor-icons/react"
import { motion, useMotionValue } from "motion/react"
import Image, { type StaticImageData } from "next/image"
import { useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react"
import { siApple } from "simple-icons"
import { Tip } from "@/components/ui/tip"
import { STICKER } from "@/components/site/sticker"
import { Tile } from "@/components/site/tile"
import { SiteSeal } from "@/components/site/seal/seals"
import bosco from "@/components/site/person/stickers/bosco.png"
import cherry from "@/components/site/person/stickers/cherry.png"
import dany from "@/components/site/person/stickers/dany.png"
import galadriel from "@/components/site/person/stickers/galadriel.png"
import pernambuco from "@/components/site/person/stickers/pernambuco.png"
import "./stickers.css"

type Sticker = {
  /** Also the key of its caption in the messages. */
  id: "pe" | "galadriel" | "dany" | "bosco" | "cherry" | "cherryColby"
  art: ReactNode
  diecut?: boolean
  /** where it sits on the lid, in % of it, and its tilt */
  x: string
  y: string
  tilt: number
}

/** A cut-out picture, with a streak of gloss masked to its own outline. */
const cutout = (src: StaticImageData, width: number) => (
  <span className="st-vinyl">
    <Image src={src} alt="" width={width} sizes={`${width * 2}px`} draggable={false} />
    <span
      className="st-gloss"
      aria-hidden
      style={{ "--mask": `url(${src.src})` } as CSSProperties}
    />
  </span>
)

/* Around the logo, the way people leave it showing. */
const STICKERS: Sticker[] = [
  {
    id: "pe",
    // the real flag, a rectangle: it sits on the sticker's white backing, which is its border
    art: (
      <span className="st-vinyl">
        <Image
          src={pernambuco}
          alt=""
          width={80}
          sizes="160px"
          draggable={false}
          className="rounded-[8px]"
        />
        <span className="st-gloss" data-shape="flag" aria-hidden />
      </span>
    ),
    x: "6%",
    y: "10%",
    tilt: -8,
  },
  { id: "galadriel", art: cutout(galadriel, 86), diecut: true, x: "70%", y: "8%", tilt: 7 },
  { id: "dany", art: cutout(dany, 86), diecut: true, x: "8%", y: "52%", tilt: 4 },
  { id: "bosco", art: cutout(bosco, 86), diecut: true, x: "70%", y: "54%", tilt: -5 },
  { id: "cherry", art: cutout(cherry, 86), diecut: true, x: "38%", y: "62%", tilt: -3 },
  {
    id: "cherryColby",
    // the gamer tag, as a seal: still here, since the sticker itself is what moves
    art: (
      <span className="st-vinyl">
        <SiteSeal id="cherry" still size={82} />
        <span className="st-gloss" data-shape="round" aria-hidden />
      </span>
    ),
    diecut: true,
    x: "38%",
    y: "4%",
    tilt: 9,
  },
]

const STEP = 16

function Sticker({
  caption,
  diecut,
  children,
  bounds,
  front,
  onGrab,
  x: left,
  y: top,
  tilt,
}: {
  caption: string
  diecut?: boolean
  children: ReactNode
  bounds: RefObject<HTMLDivElement | null>
  front: number
  onGrab: () => void
  x: string
  y: string
  tilt: number
}) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const [inHand, setInHand] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const t = useTranslations("person.stickers")
  // a sticker left focused after a drag or a click would keep the arrow keys: the page would
  // not scroll with them, the sticker would move instead. A pointer lets go; Tab still arrives.
  const letGo = () => button.current?.blur()

  return (
    <Tip label={caption}>
      <motion.button
        ref={button}
        type="button"
        aria-label={t("aria", { caption })}
        drag
        dragConstraints={bounds}
        dragMomentum={false}
        dragElastic={0}
        data-in-hand={inHand || undefined}
        onDragStart={() => setInHand(true)}
        onDragEnd={() => {
          setInHand(false)
          letGo()
          pet.notify("sticker")
        }}
        onPointerUp={letGo}
        onPointerDown={onGrab}
        onFocus={onGrab}
        onKeyDown={(event) => {
          const steps: Record<string, [number, number]> = {
            ArrowLeft: [-STEP, 0],
            ArrowRight: [STEP, 0],
            ArrowUp: [0, -STEP],
            ArrowDown: [0, STEP],
          }
          const step = steps[event.key]
          if (!step) return
          event.preventDefault()
          x.set(x.get() + step[0])
          y.set(y.get() + step[1])
        }}
        className="st-grab focus-ring absolute cursor-grab touch-none select-none active:cursor-grabbing"
        style={{ x, y, left, top, zIndex: front }}
      >
        <span
          className={STICKER}
          data-diecut={diecut || undefined}
          style={{ "--tilt": `${tilt}deg` } as CSSProperties}
        >
          {children}
        </span>
      </motion.button>
    </Tip>
  )
}

/**
 * The stickers on the lid of her MacBook, closed and seen from above: space black, the hinge at
 * the back, the notch for a thumb at the front, the logo in the middle. Drag them around it.
 */
export function Stickers() {
  const lid = useRef<HTMLDivElement>(null)
  const [order, setOrder] = useState<Record<string, number>>({})
  const topmost = useRef(1)
  const t = useTranslations("person.stickers")

  return (
    <Tile label={t("label")} icon={<StickerIcon />} note={t("note")}>
      <div className="st-desk">
        <div ref={lid} className="st-mac">
          <span className="st-mac-hinge" aria-hidden />
          <span className="st-mac-notch" aria-hidden />
          <svg className="st-mac-logo" viewBox="0 0 24 24" aria-hidden>
            <path d={siApple.path} />
          </svg>
          {STICKERS.map((item) => (
            <Sticker
              key={item.id}
              caption={t(item.id)}
              diecut={item.diecut}
              bounds={lid}
              front={order[item.id] ?? 1}
              x={item.x}
              y={item.y}
              tilt={item.tilt}
              onGrab={() => {
                topmost.current += 1
                const z = topmost.current
                setOrder((before) => ({ ...before, [item.id]: z }))
              }}
            >
              {item.art}
            </Sticker>
          ))}
        </div>
      </div>
    </Tile>
  )
}
