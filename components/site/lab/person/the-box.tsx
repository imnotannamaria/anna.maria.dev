"use client"

import {
  HandGrabbingIcon,
  PackageIcon,
  ShuffleIcon,
  SquaresFourIcon,
  XIcon,
} from "@phosphor-icons/react"
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
} from "motion/react"
import { useTranslations } from "next-intl"
import Image from "next/image"
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react"
import { CardHeader, CardLabel, CardMeta } from "@/app/components/entrepta/card"
import { pet } from "@/components/site/abimaela/abimaela"
import { Hint } from "@/components/site/hint"
import { tileClass } from "@/components/site/tile"
import { ART, Vinyl, type StickerId } from "./stickers-options"
import { useThings, type ThingId } from "./things-options"
import "./the-box.css"

type Id = StickerId | ThingId
/** where a thing lies on the floor, in % of it, and how it is turned */
type Spot = { x: number; y: number; turn: number }
type Layout = Record<Id, Spot>

/* Two ways the box can be: as it was left (a mess) and tidied (knolled: everything square, the
   things on one row and the stickers under them). Each for a wide box and a narrow one. */
const MESS: { wide: Layout; narrow: Layout } = {
  wide: {
    mac: { x: 30, y: 9, turn: 6 },
    guitar: { x: 69, y: 3, turn: -58 },
    cup: { x: 88, y: 44, turn: 10 },
    airpods: { x: 9, y: 52, turn: -14 },
    pe: { x: 5, y: 9, turn: -8 },
    galadriel: { x: 58, y: 50, turn: 6 },
    dany: { x: 17, y: 30, turn: -5 },
    bosco: { x: 40, y: 60, turn: 4 },
    cherry: { x: 75, y: 70, turn: -6 },
    cherryColby: { x: 22, y: 72, turn: 9 },
  },
  narrow: {
    mac: { x: 8, y: 3, turn: 4 },
    guitar: { x: 68, y: 22, turn: -18 },
    cup: { x: 66, y: 52, turn: 8 },
    airpods: { x: 6, y: 28, turn: -12 },
    pe: { x: 38, y: 31, turn: -8 },
    galadriel: { x: 6, y: 48, turn: 5 },
    dany: { x: 36, y: 54, turn: -4 },
    bosco: { x: 8, y: 72, turn: 6 },
    cherry: { x: 52, y: 75, turn: -5 },
    cherryColby: { x: 30, y: 87, turn: 8 },
  },
}
const TIDY: { wide: Layout; narrow: Layout } = {
  wide: {
    mac: { x: 4, y: 8, turn: 0 },
    airpods: { x: 37, y: 15, turn: 0 },
    cup: { x: 53, y: 6, turn: 0 },
    guitar: { x: 75, y: 2, turn: -90 },
    pe: { x: 4, y: 64, turn: 0 },
    galadriel: { x: 20, y: 62, turn: 0 },
    dany: { x: 36, y: 62, turn: 0 },
    bosco: { x: 52, y: 62, turn: 0 },
    cherry: { x: 68, y: 62, turn: 0 },
    cherryColby: { x: 84, y: 62, turn: 0 },
  },
  narrow: {
    mac: { x: 6, y: 2, turn: 0 },
    airpods: { x: 8, y: 25, turn: 0 },
    cup: { x: 40, y: 22, turn: 0 },
    guitar: { x: 74, y: 18, turn: 0 },
    pe: { x: 5, y: 52, turn: 0 },
    galadriel: { x: 37, y: 51, turn: 0 },
    dany: { x: 68, y: 51, turn: 0 },
    bosco: { x: 5, y: 74, turn: 0 },
    cherry: { x: 37, y: 74, turn: 0 },
    cherryColby: { x: 68, y: 74, turn: 0 },
  },
}

type Thing = { id: Id; name: string; line?: string; body: ReactNode }

function Item({
  thing,
  spot,
  index,
  tidy,
  floor,
  front,
  onGrab,
  onPick,
}: {
  thing: Thing
  spot: Spot
  index: number
  tidy: boolean
  floor: RefObject<HTMLDivElement | null>
  front: number
  onGrab: () => void
  onPick: () => void
}) {
  const reduce = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const dragged = useRef(false)

  // tidying (or messing it up again) takes back whatever the visitor moved by hand
  useEffect(() => {
    const options = reduce
      ? { duration: 0 }
      : { type: "spring" as const, stiffness: 260, damping: 28 }
    const a = animate(x, 0, options)
    const b = animate(y, 0, options)
    return () => {
      a.stop()
      b.stop()
    }
  }, [tidy, reduce, x, y])

  return (
    <motion.div
      className="st-bx-spot"
      initial={false}
      animate={{ left: `${spot.x}%`, top: `${spot.y}%`, rotate: spot.turn }}
      transition={
        reduce
          ? { duration: 0 }
          : { type: "spring", stiffness: 180, damping: 24, delay: index * 0.025 }
      }
      style={{ zIndex: front, "--i": index } as CSSProperties}
    >
      <span className="st-bx-in">
        <motion.button
          type="button"
          className="st-bx-item focus-ring"
          aria-label={`${thing.name}. Pick it up.`}
          drag
          dragConstraints={floor}
          dragMomentum={false}
          dragElastic={0.05}
          whileDrag={{ scale: 1.07 }}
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
          style={{ x, y }}
        >
          {thing.body}
        </motion.button>
        <span className="st-bx-tag text-mono-xs font-mono" aria-hidden>
          {thing.name}
        </span>
      </span>
    </motion.div>
  )
}

/**
 * The stickers and the everyday things in one open box, seen from above. Drag anything; a click
 * picks it up to look at; "tidy up" knolls the whole box, and "mess it up" puts it back.
 */
export function TheBox() {
  const stickers = useTranslations("person.stickers")
  const { things } = useThings()
  const reduce = useReducedMotion()
  const floor = useRef<HTMLDivElement>(null)
  const shown = useInView(floor, { once: true, amount: 0.2 })
  const top = useRef(10)
  const [order, setOrder] = useState<Partial<Record<Id, number>>>({})
  const [picked, setPicked] = useState<Thing | null>(null)
  const [tidy, setTidy] = useState(false)
  const [narrow, setNarrow] = useState(false)

  useEffect(() => {
    const el = floor.current
    if (!el) return
    const watch = new ResizeObserver(([entry]) =>
      setNarrow((entry?.contentRect.width ?? 999) < 640),
    )
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  useEffect(() => {
    if (!picked) return
    const close = (event: KeyboardEvent) => event.key === "Escape" && setPicked(null)
    window.addEventListener("keydown", close)
    return () => window.removeEventListener("keydown", close)
  }, [picked])

  const items: Thing[] = [
    ...things.map((item) => ({
      id: item.id,
      name: item.name,
      line: item.tagline,
      body: (
        <Image
          src={item.img}
          alt=""
          sizes="400px"
          draggable={false}
          className="st-bx-object"
          data-thing={item.id}
        />
      ),
    })),
    ...ART.map((art) => ({ id: art.id, name: stickers(art.id), body: <Vinyl art={art} /> })),
  ]
  const layout = (tidy ? TIDY : MESS)[narrow ? "narrow" : "wide"]

  return (
    <section className={tileClass({ size: "sm" }, "st-bx")}>
      <CardHeader>
        <CardLabel as="h2" icon={<PackageIcon />}>
          the box
        </CardLabel>
        <CardMeta>
          <button
            type="button"
            className="st-bx-tidy"
            aria-pressed={tidy}
            onClick={() => setTidy((was) => !was)}
          >
            {tidy ? (
              <ShuffleIcon aria-hidden size={13} />
            ) : (
              <SquaresFourIcon aria-hidden size={13} />
            )}
            {tidy ? "mess it up" : "tidy up"}
          </button>
        </CardMeta>
      </CardHeader>

      <div className="st-bx-open">
        <span className="st-bx-flap" data-side="top" aria-hidden />
        <span className="st-bx-flap" data-side="left" aria-hidden />
        <span className="st-bx-flap" data-side="right" aria-hidden />
        <span className="st-bx-flap" data-side="bottom" aria-hidden>
          <span className="st-bx-label font-mono">
            <b>handle with care</b>
            <span>anna&apos;s things · stickers &amp; everyday stuff</span>
          </span>
        </span>

        <div className="st-bx-box">
          <span className="st-bx-wall" data-side="top" aria-hidden />
          <span className="st-bx-wall" data-side="left" aria-hidden />
          <span className="st-bx-wall" data-side="right" aria-hidden />
          <span className="st-bx-wall" data-side="bottom" aria-hidden />
          <div
            ref={floor}
            className="st-bx-floor"
            data-shown={shown || reduce || undefined}
            data-tidy={tidy || undefined}
          >
            {items.map((thing, index) => (
              <Item
                key={thing.id}
                thing={thing}
                spot={layout[thing.id]}
                index={index}
                tidy={tidy}
                floor={floor}
                front={order[thing.id] ?? 1}
                onGrab={() => {
                  top.current += 1
                  setOrder((before) => ({ ...before, [thing.id]: top.current }))
                }}
                onPick={() => setPicked(thing)}
              />
            ))}

            <AnimatePresence>
              {picked ? (
                <motion.div
                  key="picked"
                  className="st-bx-hand"
                  role="dialog"
                  aria-label={picked.name}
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
                        {picked.name}
                      </p>
                      {picked.line ? (
                        <p className="text-body-md m-0 font-sans text-[var(--fg-secondary)]">
                          {picked.line}
                        </p>
                      ) : null}
                      <button
                        type="button"
                        className="st-bx-drop focus-ring"
                        onClick={() => setPicked(null)}
                        autoFocus
                      >
                        <XIcon aria-hidden size={13} /> put it back
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <Hint icon={<HandGrabbingIcon aria-hidden size={13} />} className="self-center">
        drag things around, click one to pick it up
      </Hint>
    </section>
  )
}
