"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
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
