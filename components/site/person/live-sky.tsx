"use client"

import { useTranslations } from "next-intl"
import Image from "next/image"
import { useEffect, useState } from "react"
import { RollingNumber } from "@/app/components/entrepta/rolling-number"
import { tileClass } from "@/components/site/tile"
import beach from "@/components/site/person/photos/beach.jpg"
import { minutesThere, type WeatherReading } from "./weather-data"
import "./weather.css"

type Phase = "dawn" | "day" | "dusk" | "night"

const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`

function phaseAt(minutes: number, sunrise: number, sunset: number): Phase {
  if (minutes < sunrise - 40 || minutes > sunset + 45) return "night"
  if (minutes < sunrise + 50) return "dawn"
  if (minutes > sunset - 70) return "dusk"
  return "day"
}

/** The light of the hour over the photo, and what is falling or passing in it. */
function SkyLayers({ sky, phase }: { sky: WeatherReading["sky"]; phase: Phase }) {
  return (
    <>
      <span className="st-sky-tint" data-phase={phase} aria-hidden />
      {phase === "night" && (sky === "clear" || sky === "clouds") ? (
        <span className="st-sky-stars" aria-hidden />
      ) : null}
      {phase !== "night" && sky === "clear" ? <span className="st-sky-sun" aria-hidden /> : null}
      {sky === "clouds" || sky === "rain" || sky === "thunder" ? (
        <span className="st-sky-clouds" data-dark={sky !== "clouds" || undefined} aria-hidden>
          <i />
          <i />
          <i />
        </span>
      ) : null}
      {sky === "rain" || sky === "thunder" ? (
        <span className="st-sky-rain" aria-hidden>
          <i />
          <i />
        </span>
      ) : null}
      {sky === "thunder" ? <span className="st-sky-flash" aria-hidden /> : null}
      {sky === "fog" ? <span className="st-sky-fog" aria-hidden /> : null}
    </>
  )
}

/** Where the sun is between sunrise and sunset, or the moon between sunset and sunrise. */
function SunArc({
  minutes,
  sunrise,
  sunset,
  phase,
}: {
  minutes: number
  sunrise: number
  sunset: number
  phase: Phase
}) {
  const night = phase === "night"
  const span = night ? 24 * 60 - (sunset - sunrise) : sunset - sunrise
  const since = night
    ? ((minutes - sunset + 24 * 60) % (24 * 60)) / span
    : (minutes - sunrise) / span
  const f = Math.min(1, Math.max(0, since))
  const theta = Math.PI * (1 - f)
  return (
    <div className="st-sky-arc" aria-hidden>
      <svg viewBox="0 0 200 100">
        <path d="M16 92 A84 84 0 0 1 184 92" className="st-sky-arc-path" />
        <path
          d="M16 92 A84 84 0 0 1 184 92"
          className="st-sky-arc-done"
          pathLength={1}
          strokeDasharray={`${f} 1`}
        />
        <line x1="8" y1="92" x2="192" y2="92" className="st-sky-arc-horizon" />
        <circle
          cx={100 + 84 * Math.cos(theta)}
          cy={92 - 84 * Math.sin(theta)}
          r={night ? 7 : 9}
          className="st-sky-arc-dot"
          data-night={night || undefined}
        />
      </svg>
      <p className="st-sky-arc-ends text-mono-xs font-mono">
        <span>{clock(night ? sunset : sunrise)}</span>
        <span>{clock(night ? sunrise : sunset)}</span>
      </p>
    </div>
  )
}

/**
 * The weather in Pernambuco as a live sky: the photo takes the light of the hour there (dawn,
 * day, dusk, a night with stars) and the weather (rain falling, clouds passing). The clock runs,
 * and an arc shows where the sun, or the moon, is. The first render uses the minute the server
 * read, so the browser draws the same thing before it starts the clock.
 */
export function LiveSky({ reading, now }: { reading: WeatherReading | null; now: number }) {
  const t = useTranslations("person")
  const [minutes, setMinutes] = useState(now)
  useEffect(() => {
    const id = window.setInterval(() => setMinutes(minutesThere()), 10_000)
    return () => window.clearInterval(id)
  }, [])
  const sunrise = reading?.sunrise ?? 5 * 60
  const sunset = reading?.sunset ?? 17 * 60 + 30
  const phase = phaseAt(minutes, sunrise, sunset)
  const sky = reading?.sky ?? "clear"

  return (
    <section className={tileClass({ size: "sm" }, "st-sky h-full p-0")}>
      <div className="st-sky-photo" data-phase={phase}>
        <Image
          src={beach}
          alt={t("beachAlt")}
          fill
          sizes="(min-width: 940px) 520px, 100vw"
          className="object-cover object-[50%_65%]"
        />
        <SkyLayers sky={sky} phase={phase} />
        <header className="st-sky-top text-mono-xs font-mono">
          <h2 className="m-0">Pernambuco</h2>
          <span className="st-sky-clock">
            <span className="sr-only">{t("weather.now", { time: clock(minutes) })}</span>
            <span aria-hidden>{clock(minutes)}</span>
          </span>
        </header>
        <div className="st-sky-bottom">
          <div className="flex min-w-0 flex-col gap-1">
            {reading ? (
              <>
                <p className="st-sky-temp m-0 font-serif">
                  <RollingNumber value={reading.temperature} height={64} />
                  <span aria-hidden>°</span>
                </p>
                <p className="text-mono-sm m-0 font-mono">
                  {t(`sky.${reading.text}`)} · {t(`weather.phase.${phase}`)}
                </p>
                <p className="st-sky-chips text-mono-xs m-0 font-mono">
                  <span>{t("weather.feels", { n: reading.feelsLike })}</span>
                  <span>{t("weather.wind", { n: reading.wind })}</span>
                  <span>{t("weather.humidity", { n: reading.humidity })}</span>
                </p>
              </>
            ) : (
              <p className="text-mono-sm m-0 font-mono">{t("weather.noAnswer")}</p>
            )}
          </div>
          <SunArc minutes={minutes} sunrise={sunrise} sunset={sunset} phase={phase} />
        </div>
      </div>
    </section>
  )
}
