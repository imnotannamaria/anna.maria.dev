import { FlaskIcon, UserIcon } from "@phosphor-icons/react/dist/ssr"
import { useTranslations } from "next-intl"
import { getTranslations } from "next-intl/server"
import Image from "next/image"
import Link from "next/link"
import { Suspense, type ReactNode } from "react"
import { Reveal } from "@/app/components/entrepta/reveal"
import { Hint } from "@/components/site/hint"
import { Lede, PageLabel } from "@/components/site/page-header"
import { CameraRoll } from "@/components/site/person/camera-roll"
import { Favorites } from "@/components/site/person/favorites"
import { Playlist } from "@/components/site/person/playlist"
import { Shelf } from "@/components/site/person/shelf"
import { TILE_SURFACE } from "@/components/site/tile"
import { TodayActivityCard } from "@/components/wristkit/today-activity-card"
import { loadTodayActivity } from "@/components/wristkit/today-activity-card/load"
import type { LogEntry } from "@/lib/log/validation"
import { cn } from "@/lib/utils"
import type { Sky, SkyReading } from "./sky-data"
import { StickerLid } from "./stickers-options"
import { TheBox } from "./the-box"
import { ThingsKnoll } from "./things-options"
import { WeatherSky } from "./weather-options"
import "@/components/site/person/person.css"
import "./person-lab.css"

export type Preview = { sky: Sky | null; at: number | null }

/** The rings, as on /person (copied: the page does not export them). */
async function Rings() {
  const t = await getTranslations("person")
  const state = await loadTodayActivity({ tz: "America/Sao_Paulo", goals: { exerciseMinutes: 90 } })
  return (
    <Link
      href="https://wristkit-web.vercel.app/"
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("wristkit")}
      className="flex h-full flex-col"
    >
      <TodayActivityCard state={state} className={cn(TILE_SURFACE, "flex-1 p-4 max-sm:p-4")} />
    </Link>
  )
}

/** /person as it would be, with the picked cards: the bento (version 1) or the box (version 2). */
function Variant({
  box,
  log,
  sky,
  preview,
}: {
  box: boolean
  log: LogEntry[] | null
  sky: SkyReading | null
  preview: Preview
}) {
  const t = useTranslations("person")
  const area = (name: string, index: number, child: ReactNode) => (
    <Reveal index={index} className="st-area" style={{ gridArea: name }}>
      {child}
    </Reveal>
  )
  return (
    <article className="st-room st-person">
      <header className="st-me">
        <div className="st-me-photo">
          <Image
            src="/images/avatar.png"
            alt={t("avatarAlt")}
            width={280}
            height={280}
            sizes="280px"
            className="st-me-avatar"
          />
        </div>
        <div className="flex flex-col justify-center gap-4">
          <PageLabel icon={<UserIcon aria-hidden size={13} weight="bold" />} label={t("label")} />
          <Lede>{t("bio")}</Lede>
        </div>
        <div className="st-rolls">
          <CameraRoll roll="anna" />
          <CameraRoll roll="food" />
          <CameraRoll roll="abimaela" />
        </div>
      </header>

      <div className={box ? "st-bento st-plv-box" : "st-bento st-plv-bento"}>
        {area("list", 0, <Playlist />)}
        {area(
          "rings",
          1,
          <Suspense
            fallback={
              <TodayActivityCard
                state={{ kind: "loading" }}
                className={cn(TILE_SURFACE, "p-4 max-sm:p-4")}
              />
            }
          >
            <Rings />
          </Suspense>,
        )}
        {area("favorites", 2, <Favorites />)}
        {area("weather", 3, <WeatherSky reading={sky} preview={preview} />)}
        <div className="st-area" style={{ gridArea: "shelf" }}>
          <Shelf entries={log} />
        </div>
        {box ? (
          area("box", 0, <TheBox />)
        ) : (
          <>
            {area("stickers", 0, <StickerLid />)}
            {area("things", 1, <ThingsKnoll />)}
          </>
        )}
      </div>
    </article>
  )
}

const SKIES = ["clear", "clouds", "rain", "thunder", "fog"] as const
const TIMES = {
  amanhecer: "dawn",
  "meio-dia": "noon",
  "pôr do sol": "dusk",
  noite: "night",
} as const

export function PersonLab({
  log,
  sky,
  preview,
  query,
}: {
  log: LogEntry[] | null
  sky: SkyReading | null
  preview: Preview
  query: { sky?: string; at?: string }
}) {
  const href = (next: { sky?: string; at?: string }) => {
    const params = new URLSearchParams()
    const merged = { ...query, ...next }
    if (merged.sky) params.set("sky", merged.sky)
    if (merged.at) params.set("at", merged.at)
    const search = params.toString()
    return search ? `?${search}` : "?"
  }
  return (
    <div className="st-pl">
      <header className="st-pl-intro">
        <PageLabel
          icon={<FlaskIcon aria-hidden size={13} weight="bold" />}
          label="lab · /person, rodada 2"
        />
        <Lede>
          As suas escolhas montadas na página inteira, de dois jeitos: no bento, e com os stickers e
          os everyday things juntos numa caixa.
        </Lede>
        <Hint icon={<FlaskIcon aria-hidden size={13} />}>
          Só existe em dev. Arraste, passe o mouse, clique; na caixa, experimente o tidy up.
        </Hint>
        <nav className="st-pl-tools text-mono-xs font-mono" aria-label="weather preview">
          <span>céu</span>
          <Link href={href({ sky: "" })} aria-current={!query.sky || undefined}>
            o de agora
          </Link>
          {SKIES.map((value) => (
            <Link
              key={value}
              href={href({ sky: value })}
              aria-current={query.sky === value || undefined}
            >
              {value}
            </Link>
          ))}
          <span>hora</span>
          <Link href={href({ at: "" })} aria-current={!query.at || undefined}>
            agora
          </Link>
          {Object.entries(TIMES).map(([label, value]) => (
            <Link
              key={value}
              href={href({ at: value })}
              aria-current={query.at === value || undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <nav className="st-pl-jump text-mono-sm font-mono" aria-label="versions">
          <a href="#v1">1 · bento: Mac, knolling, céu ao vivo</a>
          <a href="#v2">2 · a caixa: stickers e coisas juntos</a>
        </nav>
      </header>

      <section id="v1" className="st-pl-version">
        <h2 className="st-pl-version-title text-mono-sm font-mono">
          versão 1 · bento com as escolhas
        </h2>
        <Variant box={false} log={log} sky={sky} preview={preview} />
      </section>

      <section id="v2" className="st-pl-version">
        <h2 className="st-pl-version-title text-mono-sm font-mono">
          versão 2 · a caixa no lugar dos stickers e dos everyday things
        </h2>
        <Variant box log={log} sky={sky} preview={preview} />
      </section>
    </div>
  )
}
