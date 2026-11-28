"use client"

import {
  CloudFogIcon,
  CloudIcon,
  CloudLightningIcon,
  CloudRainIcon,
  MoonIcon,
  SunIcon,
  type Icon,
} from "@phosphor-icons/react"
import { motion, useReducedMotion } from "motion/react"
import Image from "next/image"
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react"
import { RollingNumber } from "@/app/components/entrepta/rolling-number"
import { tileClass } from "@/components/site/tile"
import beach from "@/components/site/person/photos/beach.jpg"
import type { Sky, SkyReading } from "./sky-data"
import "./weather-options.css"

type Preview = { sky: Sky | null; at: number | null }
type Phase = "dawn" | "day" | "dusk" | "night"

/** Minutes since midnight in Pernambuco, read only after mount so the server and the browser
 *  never disagree about the time. */
function useRecifeMinutes() {
  const [minutes, setMinutes] = useState<number | null>(null)
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      timeZone: "America/Recife",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
    const read = () => {
      const [h = "0", m = "0"] = format.format(new Date()).split(":")
      setMinutes(Number(h) * 60 + Number(m))
    }
    read()
    const id = window.setInterval(read, 10_000)
    return () => window.clearInterval(id)
  }, [])
  return minutes
}

const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`

function phaseAt(minutes: number, sunrise: number, sunset: number): Phase {
  if (minutes < sunrise - 40 || minutes > sunset + 45) return "night"
  if (minutes < sunrise + 50) return "dawn"
  if (minutes > sunset - 70) return "dusk"
  return "day"
}

const SKY_WORDS: Record<Sky, string> = {
  clear: "clear",
  clouds: "cloudy",
  fog: "foggy",
  rain: "raining",
  thunder: "stormy",
}
const SKY_ICON: Record<Sky, Icon> = {
  clear: SunIcon,
  clouds: CloudIcon,
  fog: CloudFogIcon,
  rain: CloudRainIcon,
  thunder: CloudLightningIcon,
}

function useScene(reading: SkyReading | null, preview: Preview) {
  const now = useRecifeMinutes()
  const sunrise = reading?.sunrise ?? 5 * 60 + 5
  const sunset = reading?.sunset ?? 17 * 60 + 25
  const minutes = preview.at ?? now
  const sky = preview.sky ?? reading?.sky ?? "clear"
  const phase = minutes === null ? "day" : phaseAt(minutes, sunrise, sunset)
  return { minutes, sky, phase, sunrise, sunset }
}

/** The weather drawn over the photo: the light of the hour, and what is falling or passing. */
function SkyLayers({ sky, phase }: { sky: Sky; phase: Phase }) {
  return (
    <>
      <span className="st-wo-tint" data-phase={phase} aria-hidden />
      {phase === "night" && (sky === "clear" || sky === "clouds") ? (
        <span className="st-wo-stars" aria-hidden />
      ) : null}
      {phase !== "night" && sky === "clear" ? <span className="st-wo-sun" aria-hidden /> : null}
      {sky === "clouds" || sky === "rain" || sky === "thunder" ? (
        <span className="st-wo-clouds" data-dark={sky !== "clouds" || undefined} aria-hidden>
          <i />
          <i />
          <i />
        </span>
      ) : null}
      {sky === "rain" || sky === "thunder" ? (
        <span className="st-wo-rain" aria-hidden>
          <i />
          <i />
        </span>
      ) : null}
      {sky === "thunder" ? <span className="st-wo-flash" aria-hidden /> : null}
      {sky === "fog" ? <span className="st-wo-fog" aria-hidden /> : null}
    </>
  )
}

/* ------------------------------------------------------------------ A: live sky */

function SunArc({
  minutes,
  sunrise,
  sunset,
  phase,
}: {
  minutes: number | null
  sunrise: number
  sunset: number
  phase: Phase
}) {
  const night = phase === "night"
  // by day the sun runs sunrise → sunset; by night the moon runs sunset → next sunrise
  const span = night ? 24 * 60 - (sunset - sunrise) : sunset - sunrise
  const since =
    minutes === null
      ? 0.5
      : night
        ? ((minutes - sunset + 24 * 60) % (24 * 60)) / span
        : (minutes - sunrise) / span
  const f = Math.min(1, Math.max(0, since))
  const theta = Math.PI * (1 - f)
  const x = 100 + 84 * Math.cos(theta)
  const y = 92 - 84 * Math.sin(theta)
  return (
    <div className="st-wo-arc">
      <svg viewBox="0 0 200 100" aria-hidden>
        <path d="M16 92 A84 84 0 0 1 184 92" className="st-wo-arc-path" />
        <path
          d="M16 92 A84 84 0 0 1 184 92"
          className="st-wo-arc-done"
          pathLength={1}
          strokeDasharray={`${f} 1`}
        />
        <line x1="8" y1="92" x2="192" y2="92" className="st-wo-arc-horizon" />
        <circle
          cx={x}
          cy={y}
          r={night ? 7 : 9}
          className="st-wo-arc-dot"
          data-night={night || undefined}
        />
      </svg>
      <p className="st-wo-arc-ends text-mono-xs font-mono">
        <span>{night ? clock(sunset) : clock(sunrise)}</span>
        <span>{night ? clock(sunrise) : clock(sunset)}</span>
      </p>
    </div>
  )
}

export function WeatherSky({ reading, preview }: { reading: SkyReading | null; preview: Preview }) {
  const { minutes, sky, phase, sunrise, sunset } = useScene(reading, preview)
  return (
    <section className={tileClass({ size: "sm" }, "st-wo-card p-0")}>
      <div className="st-wo-photo" data-phase={phase}>
        <Image
          src={beach}
          alt="The beach in Pernambuco"
          fill
          sizes="560px"
          className="object-cover object-[50%_65%]"
        />
        <SkyLayers sky={sky} phase={phase} />
        <header className="st-wo-top text-mono-xs font-mono">
          <span>Pernambuco</span>
          <span
            className="st-wo-clock"
            aria-label={minutes === null ? undefined : `${clock(minutes)} there`}
          >
            {minutes === null ? "--:--" : clock(minutes).replace(":", " : ")}
          </span>
        </header>
        <div className="st-wo-bottom">
          <div className="flex flex-col gap-1">
            <p className="st-wo-temp m-0 font-serif">
              {reading ? <RollingNumber value={reading.temperature} height={64} /> : "--"}
              <span>°</span>
            </p>
            <p className="text-mono-sm m-0 font-mono">
              {SKY_WORDS[sky]} · {phase === "night" ? "night" : phase}
            </p>
            {reading ? (
              <p className="st-wo-chips text-mono-xs m-0 font-mono">
                <span>feels {reading.feelsLike}°</span>
                <span>wind {reading.wind} km/h</span>
                <span>humidity {reading.humidity}%</span>
              </p>
            ) : null}
          </div>
          <SunArc minutes={minutes} sunrise={sunrise} sunset={sunset} phase={phase} />
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ B: the window */

const MASK_W = 240
const MASK_H = 160

export function WeatherWindow({
  reading,
  preview,
}: {
  reading: SkyReading | null
  preview: Preview
}) {
  const { sky, phase } = useScene(reading, preview)
  const glass = useRef<HTMLDivElement>(null)
  const fog = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement | null>(null)
  const last = useRef<{ x: number; y: number } | null>(null)
  const quiet = useRef(0)
  const frame = useRef(0)
  const words = reading ? `${reading.temperature}°` : "oi"

  // The fog is a blurred copy of the photo; what shows of it is a small canvas used as its mask.
  // Wiping cuts holes in the canvas; every frame a little fog comes back, until it is whole again
  // and the loop stops. The temperature is written on the glass with a finger: always clear.
  useEffect(() => {
    const paper = document.createElement("canvas")
    paper.width = MASK_W
    paper.height = MASK_H
    canvas.current = paper
    const ink = paper.getContext("2d")
    if (!ink) return
    ink.fillStyle = "#000"
    ink.fillRect(0, 0, MASK_W, MASK_H)
    const write = () => {
      ink.save()
      ink.globalCompositeOperation = "destination-out"
      ink.font = `italic 600 62px ${getComputedStyle(document.documentElement).getPropertyValue("--font-serif") || "serif"}`
      ink.textAlign = "center"
      ink.textBaseline = "middle"
      ink.rotate(-0.08)
      ink.fillText(words, MASK_W * 0.42, MASK_H * 0.55)
      ink.restore()
    }
    const paint = () => {
      write()
      if (fog.current) fog.current.style.maskImage = `url(${paper.toDataURL()})`
    }
    paint()
    let running = true
    const tick = () => {
      if (!running) return
      frame.current = requestAnimationFrame(tick)
      if (quiet.current > 260) return
      quiet.current += 1
      ink.globalCompositeOperation = "source-over"
      ink.fillStyle = "rgb(0 0 0 / 0.012)"
      ink.fillRect(0, 0, MASK_W, MASK_H)
      if (quiet.current % 2 === 0) paint()
    }
    frame.current = requestAnimationFrame(tick)
    return () => {
      running = false
      cancelAnimationFrame(frame.current)
    }
  }, [words])

  const wipe = (event: PointerEvent<HTMLDivElement>) => {
    const box = glass.current?.getBoundingClientRect()
    const ink = canvas.current?.getContext("2d")
    if (!box || !ink) return
    const x = ((event.clientX - box.left) / box.width) * MASK_W
    const y = ((event.clientY - box.top) / box.height) * MASK_H
    ink.globalCompositeOperation = "destination-out"
    ink.lineCap = "round"
    ink.lineWidth = 26
    ink.strokeStyle = "#000"
    ink.beginPath()
    ink.moveTo(last.current?.x ?? x, last.current?.y ?? y)
    ink.lineTo(x, y)
    ink.stroke()
    last.current = { x, y }
    quiet.current = 0
  }

  return (
    <section className={tileClass({ size: "sm" }, "st-wo-card st-wo-window-card p-0")}>
      <div className="st-wo-window">
        <div
          ref={glass}
          className="st-wo-glass"
          onPointerMove={wipe}
          onPointerLeave={() => (last.current = null)}
        >
          <div className="st-wo-photo" data-phase={phase}>
            <Image
              src={beach}
              alt="The beach in Pernambuco, through the window"
              fill
              sizes="560px"
              className="object-cover object-[50%_65%]"
            />
            <SkyLayers sky={sky} phase={phase} />
          </div>
          <div ref={fog} className="st-wo-fogged" aria-hidden>
            <Image
              src={beach}
              alt=""
              fill
              sizes="280px"
              className="object-cover object-[50%_65%]"
            />
          </div>
          {sky === "rain" || sky === "thunder" ? (
            <span className="st-wo-drops" aria-hidden>
              {Array.from({ length: 9 }, (_, i) => (
                <i key={i} style={{ "--i": i } as CSSProperties} />
              ))}
            </span>
          ) : null}
        </div>
        <span className="st-wo-mullion" aria-hidden />
      </div>
      <p className="st-wo-sill text-mono-xs font-mono">
        <span>
          Pernambuco ·{" "}
          {reading ? `${reading.temperature}°, ${SKY_WORDS[sky]}` : "the glass is foggy"}
        </span>
        <span>wipe the glass</span>
      </p>
    </section>
  )
}

/* ------------------------------------------------------------------ C: forecast */

function curve(points: { x: number; y: number }[]) {
  // a smooth line through every point (Catmull-Rom, as cubic Béziers)
  return points
    .map((p, i) => {
      if (i === 0) return `M${p.x},${p.y}`
      const a = points[i - 2] ?? points[i - 1]!
      const b = points[i - 1]!
      const c = p
      const d = points[i + 1] ?? p
      const c1 = { x: b.x + (c.x - a.x) / 6, y: b.y + (c.y - a.y) / 6 }
      const c2 = { x: c.x - (d.x - b.x) / 6, y: c.y - (d.y - b.y) / 6 }
      return `C${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${c.x},${c.y.toFixed(1)}`
    })
    .join(" ")
}

export function WeatherForecast({
  reading,
  preview,
}: {
  reading: SkyReading | null
  preview: Preview
}) {
  const reduce = useReducedMotion()
  const { sky, phase } = useScene(reading, preview)
  const SkyNow = phase === "night" && sky === "clear" ? MoonIcon : SKY_ICON[sky]
  const hours = reading?.hours ?? []
  const temps = hours.map((hour) => hour.temperature)
  const low = Math.min(...temps)
  const high = Math.max(...temps)
  const points = hours.map((hour, i) => ({
    // the middle of each hour's column, so the line meets the labels under it
    x: ((i + 0.5) / hours.length) * 600,
    y: 70 - ((hour.temperature - low) / Math.max(1, high - low)) * 46,
  }))

  return (
    <section className={tileClass({ size: "sm" }, "st-wo-card p-0")}>
      <div className="st-wo-photo st-wo-dim" data-phase={phase}>
        <Image src={beach} alt="" fill sizes="560px" className="object-cover object-[50%_65%]" />
        <SkyLayers sky={sky} phase={phase} />
        <div className="st-wo-fc">
          <header className="flex items-start justify-between gap-4">
            <div>
              <p className="text-mono-xs m-0 font-mono tracking-widest uppercase opacity-80">
                Pernambuco
              </p>
              <p className="st-wo-temp m-0 font-serif">
                {reading ? reading.temperature : "--"}
                <span>°</span>
              </p>
            </div>
            <div className="flex flex-col items-end gap-1 pt-2 text-right">
              <SkyNow aria-hidden size={30} weight="duotone" />
              <span className="text-mono-sm font-mono">{SKY_WORDS[sky]}</span>
              {reading ? (
                <span className="text-mono-xs font-mono opacity-80">
                  ↑{high}° ↓{low}° · feels {reading.feelsLike}°
                </span>
              ) : null}
            </div>
          </header>
          {hours.length ? (
            <motion.div
              className="st-wo-chart"
              initial={reduce ? false : "hidden"}
              whileInView="shown"
              viewport={{ once: true, amount: 0.4 }}
            >
              <svg viewBox="0 0 600 84" preserveAspectRatio="none" aria-hidden>
                <motion.path
                  d={curve(points)}
                  className="st-wo-line"
                  variants={{ hidden: { pathLength: 0 }, shown: { pathLength: 1 } }}
                  transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
              <ol className="st-wo-hours">
                {hours.map((hour, i) => {
                  const HourIcon = SKY_ICON[hour.sky]
                  return (
                    <li
                      key={i}
                      data-now={i === 0 || undefined}
                      style={{ "--y": `${points[i]?.y ?? 0}px` } as CSSProperties}
                    >
                      <span className="st-wo-dot" />
                      <span className="text-mono-sm font-mono">{hour.temperature}°</span>
                      <HourIcon aria-hidden size={14} />
                      <span className="text-mono-xs font-mono opacity-75">
                        {i === 0 ? "now" : `${String(hour.hour).padStart(2, "0")}h`}
                      </span>
                    </li>
                  )
                })}
              </ol>
            </motion.div>
          ) : (
            <p className="text-mono-sm m-0 font-mono">The forecast did not answer.</p>
          )}
        </div>
      </div>
    </section>
  )
}
