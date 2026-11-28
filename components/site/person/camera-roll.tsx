"use client"

import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useTranslations } from "next-intl"
import { useState } from "react"
import { Polaroid } from "@/components/site/polaroid"
import { Tip } from "@/components/ui/tip"
import { ROLLS, type Photo, type Roll } from "./rolls"
import "./camera-roll.css"

const TILTS = [-7, 5, -3, 8, -5, 6, -4]
const IN_PILE = 4

/* where each photo goes by its place in the pile (0 is the top): piled, and fanned out like cards
   in a hand while the pile is hovered or focused */
const PILED = (position: number, n: number) => ({
  rotate: position === 0 ? -2 : TILTS[n % TILTS.length],
  x: position * 7,
  y: position * -4,
  scale: 1 - position * 0.03,
})
const FANNED = [
  { rotate: -3, x: 0, y: -6, scale: 1 },
  { rotate: 10, x: 24, y: 2, scale: 0.97 },
  { rotate: -12, x: -24, y: 4, scale: 0.95 },
  { rotate: 18, x: 38, y: 12, scale: 0.92 },
]

export function CameraRoll({ roll }: { roll: Roll }) {
  const photos: readonly Photo[] = ROLLS[roll]
  const [queue, setQueue] = useState(() => photos.map((_, index) => index))
  const [open, setOpen] = useState(false)
  const [shots, setShots] = useState(0)
  const reduce = useReducedMotion()
  const t = useTranslations("person")
  const top = photos[queue[0]]

  return (
    <div className="st-roll">
      <Tip label={t(`rolls.${roll}`)}>
        <button
          type="button"
          // the caption is visible text, so it leads the name: a voice-control user can say it
          aria-label={t("roll", {
            caption: t(`captions.${top.alt}`),
            roll: t(`rolls.${roll}`),
            alt: t(`photos.${top.alt}`),
            n: queue[0] + 1,
            total: queue.length,
          })}
          className="st-roll-pile focus-ring"
          onPointerEnter={() => setOpen(true)}
          onPointerLeave={() => setOpen(false)}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onClick={() => {
            setQueue(([first, ...rest]) => [...rest, first])
            setShots((count) => count + 1)
          }}
        >
          {queue.slice(0, IN_PILE).map((n, position) => (
            <motion.span
              key={n}
              className="st-roll-photo"
              initial={false}
              animate={{
                ...(open && !reduce ? FANNED[position] : PILED(position, n)),
                zIndex: IN_PILE - position,
              }}
              transition={
                reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 22 }
              }
            >
              <Polaroid
                src={photos[n].src}
                emoji={photos[n].emoji}
                caption={t(`captions.${photos[n].alt}`)}
                count={`${n + 1}/${photos.length}`}
                sizes="140px"
                className="h-full"
              />
            </motion.span>
          ))}
          {/* a flash on every click, the camera taking the next one */}
          <AnimatePresence>
            {shots > 0 && !reduce ? (
              <motion.span
                key={shots}
                aria-hidden
                className="st-roll-flash"
                initial={{ opacity: 0.9 }}
                animate={{ opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              />
            ) : null}
          </AnimatePresence>
        </button>
      </Tip>
    </div>
  )
}
