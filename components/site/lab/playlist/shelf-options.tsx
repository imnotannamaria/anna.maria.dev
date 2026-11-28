"use client"

import { VinylRecordIcon } from "@phosphor-icons/react"
import { useTranslations } from "next-intl"
import Image from "next/image"
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react"
import { ArrowLink } from "@/app/components/entrepta/arrow-link"
import { Tile } from "@/components/site/tile"
import { Case, NowPlaying, useDeck } from "./deck"

function Shell({ note, children }: { note?: string; children: ReactNode }) {
  const t = useTranslations("person.playlist")
  const { track } = useDeck()
  return (
    <Tile
      label={t("label")}
      icon={<VinylRecordIcon />}
      note={
        track ? (
          <ArrowLink href={track.spotifyUrl} external className="text-mono-xs">
            spotify
          </ArrowLink>
        ) : (
          note
        )
      }
    >
      <div className="st-ds">{children}</div>
    </Tile>
  )
}

/** Keeps the playing CD in view inside its own scroller, without moving the page. */
function useKeepInView(index: number) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current?.querySelector<HTMLElement>(`[data-i="${index}"]`)
    const scroller = box.current
    if (!el || !scroller) return
    const top = el.offsetTop - scroller.clientHeight / 2 + el.clientHeight / 2
    scroller.scrollTo({ top, behavior: "smooth" })
  }, [index])
  return box
}

/* ------------------------------------------------------------------ A: the shelf, spines up */

export function ShelfSpines() {
  const t = useTranslations("person.playlist")
  const { tracks, currentIndex, running, pick } = useDeck()
  return (
    <Shell>
      <NowPlaying compact />
      <div className="st-ds-shelf">
        {tracks.map((track, i) => (
          <button
            key={track.id}
            type="button"
            className="st-ds-spine focus-ring"
            data-i={i}
            aria-current={i === currentIndex || undefined}
            aria-label={`${track.name}, ${track.artist}. ${i === currentIndex && running ? t("pause") : t("play")}`}
            onClick={() => pick(i)}
            style={{ "--cover": `url(${track.coverUrl})` } as CSSProperties}
          >
            <span className="st-ds-spine-text text-mono-xs font-mono">{track.name}</span>
          </button>
        ))}
      </div>
    </Shell>
  )
}

/* ------------------------------------------------------------------ B: the rack, covers out */

export function ShelfRack() {
  const t = useTranslations("person.playlist")
  const { tracks, currentIndex, running, pick } = useDeck()
  const box = useKeepInView(currentIndex)
  return (
    <Shell>
      <NowPlaying compact />
      <div ref={box} className="st-ds-scroll">
        <div className="st-ds-rack">
          {tracks.map((track, i) => (
            <button
              key={track.id}
              type="button"
              className="st-ds-slot focus-ring"
              data-i={i}
              aria-current={i === currentIndex || undefined}
              aria-label={`${track.name}, ${track.artist}. ${i === currentIndex && running ? t("pause") : t("play")}`}
              onClick={() => pick(i)}
            >
              <Case
                track={track}
                size={60}
                out={i === currentIndex}
                spinning={i === currentIndex && running}
              />
            </button>
          ))}
        </div>
      </div>
    </Shell>
  )
}

/* ------------------------------------------------------------------ C: the tower, spines flat */

export function ShelfTower() {
  const t = useTranslations("person.playlist")
  const { tracks, currentIndex, running, pick } = useDeck()
  const box = useKeepInView(currentIndex)
  return (
    <Shell>
      <NowPlaying compact />
      <div ref={box} className="st-ds-scroll st-ds-tower-scroll">
        <ol className="st-ds-tower">
          {tracks.map((track, i) => (
            <li key={track.id}>
              <button
                type="button"
                className="st-ds-case focus-ring"
                data-i={i}
                aria-current={i === currentIndex || undefined}
                aria-label={`${track.name}, ${track.artist}. ${i === currentIndex && running ? t("pause") : t("play")}`}
                onClick={() => pick(i)}
              >
                <span className="st-ds-case-cover">
                  {track.coverUrl ? (
                    <Image src={track.coverUrl} alt="" fill sizes="44px" unoptimized />
                  ) : null}
                </span>
                <span className="st-ds-case-name text-mono-xs font-mono">{track.name}</span>
                <span className="st-ds-case-artist text-mono-xs font-mono">{track.artist}</span>
                <span className="st-ds-case-year text-mono-xs font-mono">{track.year ?? ""}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </Shell>
  )
}
