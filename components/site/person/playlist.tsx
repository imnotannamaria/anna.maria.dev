"use client"

import { useTranslations } from "next-intl"
import {
  PauseIcon,
  MusicNotesIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
  VinylRecordIcon,
} from "@phosphor-icons/react"
import Image from "next/image"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { ArrowLink } from "@/app/components/entrepta/arrow-link"
import { Button } from "@/app/components/entrepta/button"
import { useMuted } from "@/lib/sound-muted"
import type { SimplifiedTrack } from "@/lib/spotify"
import { useNowPlayingStore } from "@/store/nowPlayingStore"
import { Tile } from "@/components/site/tile"
import "./playlist.css"

function minutes(ms: number): string {
  const total = Math.floor(ms / 1000)
  return `${Math.floor(total / 60)}:${(total % 60).toString().padStart(2, "0")}`
}

/** Places drawn while the songs come in: the rack keeps its shape, and only fills. */
const EMPTY_SLOTS = 8

/**
 * A CD in its jewel case: the cover under the plastic, the hinge on the left, the disc behind it.
 * The disc slides out (to the side, or up, in the rack) and turns while the song plays. Until the
 * cover has come in, or when there is none, the case shows a note: never an empty square.
 */
function Case({
  track,
  size,
  out = false,
  spinning = false,
  rise = false,
}: {
  track?: SimplifiedTrack
  size: number
  out?: boolean
  spinning?: boolean
  /** the disc comes out of the top, as from a case standing in a rack */
  rise?: boolean
}) {
  const [shown, setShown] = useState<string | null>(null)
  const [broken, setBroken] = useState<string | null>(null)
  return (
    <span
      className="st-cd"
      data-out={out || undefined}
      data-rise={rise || undefined}
      data-spinning={spinning || undefined}
      style={{ "--s": `${size}px` } as CSSProperties}
    >
      <span className="st-cd-disc" aria-hidden />
      <span className="st-cd-case" data-empty={!track || shown !== track.id || undefined}>
        <MusicNotesIcon aria-hidden size={Math.round(size / 3.5)} />
        {track?.coverUrl && broken !== track.id ? (
          <Image
            key={track.id}
            src={track.coverUrl}
            alt=""
            fill
            sizes={`${size * 2}px`}
            unoptimized
            onLoad={() => setShown(track.id)}
            onError={() => setBroken(track.id)}
          />
        ) : null}
        <span className="st-cd-hinge" aria-hidden />
        <span className="st-cd-gloss" aria-hidden />
      </span>
    </span>
  )
}

/**
 * Me as a playlist, as a rack of CDs: the one playing on top, out of its case, and the whole
 * playlist under it, covers out, four to a shelf. A CD from the rack plays that song; the rack
 * follows the song that is playing, scrolling inside itself, never the page.
 */
export function Playlist() {
  const { tracks, currentIndex, elapsedMs, status, running, load, tick, toggle, next, prev, pick } =
    useNowPlayingStore()
  const t = useTranslations("person.playlist")
  const audioRef = useRef<HTMLAudioElement>(null)
  const rack = useRef<HTMLDivElement>(null)
  const silenced = useMuted()
  const [armed, setArmed] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [clip, setClip] = useState<{ index: number; elapsed: number; total: number } | null>(null)

  useEffect(() => {
    load()
  }, [load])

  const track = tracks[currentIndex]

  useEffect(() => {
    if (status !== "playing" || playing) return
    const id = setInterval(() => tick(), 1000)
    return () => clearInterval(id)
  }, [status, playing, tick])

  useEffect(() => {
    const el = audioRef.current
    if (!el || !track?.previewUrl || !armed) return
    if (running) el.play().catch(() => setPlaying(false))
    else el.pause()
  }, [running, armed, track?.previewUrl, currentIndex])

  // the playing CD stays in view inside the rack's own scroller
  useEffect(() => {
    const scroller = rack.current?.querySelector<HTMLElement>(".st-rack")
    const slot = scroller?.querySelector<HTMLElement>(`[data-i="${currentIndex}"]`)
    if (!scroller || !slot) return
    scroller.scrollTo({
      top: slot.offsetTop - scroller.clientHeight / 2 + slot.clientHeight / 2,
      behavior: "smooth",
    })
  }, [currentIndex, tracks.length])

  if (status !== "playing" || !track) {
    const failed = status === "error"
    // The same rows as the playing state, drawn empty: the card keeps its shape while the songs
    // come in, and only fills.
    return (
      <Tile
        label={t("label")}
        icon={<VinylRecordIcon />}
        note={
          <span aria-hidden className="text-mono-xs invisible">
            spotify
          </span>
        }
      >
        <div className="st-deck" aria-busy={status === "loading"}>
          <div className="st-np">
            <div className="st-np-row">
              <Case size={76} />
              <div className="st-np-words">
                <p aria-hidden className="text-heading-md flex py-[0.3em] font-serif">
                  <span className="st-player-bar" style={{ width: "80%" }} />
                </p>
                <p
                  className="text-mono-sm m-0 truncate font-mono text-[var(--fg-muted)]"
                  role="status"
                >
                  {failed ? t("error") : status === "empty" ? t("empty") : t("loading")}
                </p>
              </div>
            </div>
            {failed ? (
              <div className="flex h-10 items-center justify-center">
                <Button variant="secondary" size="sm" onClick={() => load()}>
                  {t("retry")}
                </Button>
              </div>
            ) : (
              <div className="st-np-controls opacity-45" aria-hidden>
                <span className="text-mono-xs w-9 font-mono text-[var(--fg-muted)] tabular-nums">
                  0:00
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="rounded-full"
                    disabled
                    tabIndex={-1}
                  >
                    <SkipBackIcon aria-hidden size={14} weight="fill" />
                  </Button>
                  <Button size="icon-md" className="rounded-full" disabled tabIndex={-1}>
                    <PlayIcon aria-hidden size={16} weight="fill" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="rounded-full"
                    disabled
                    tabIndex={-1}
                  >
                    <SkipForwardIcon aria-hidden size={14} weight="fill" />
                  </Button>
                </div>
                <span className="text-mono-xs w-9 text-right font-mono text-[var(--fg-muted)] tabular-nums">
                  0:00
                </span>
              </div>
            )}
            <span className="st-np-progress" aria-hidden />
          </div>
          <div className="st-rack-scroll" aria-hidden>
            <div className="st-rack">
              {Array.from({ length: EMPTY_SLOTS }, (_, i) => (
                <span key={i} className="st-rack-slot">
                  <Case size={60} />
                </span>
              ))}
            </div>
          </div>
        </div>
      </Tile>
    )
  }

  const arm = (action: () => void) => () => {
    setArmed(true)
    action()
  }
  const hasClip = playing && clip !== null && clip.index === currentIndex
  const elapsed = hasClip ? clip.elapsed : elapsedMs
  const total = hasClip ? clip.total : track.durationMs
  const progress = total > 0 ? Math.min(elapsed / total, 1) : 0

  return (
    <Tile
      label={t("label")}
      icon={<VinylRecordIcon />}
      note={
        <ArrowLink href={track.spotifyUrl} external className="text-mono-xs">
          spotify
        </ArrowLink>
      }
    >
      {track.previewUrl ? (
        <audio
          ref={audioRef}
          src={track.previewUrl}
          preload="none"
          muted={silenced}
          className="hidden"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => setPlaying(false)}
          onTimeUpdate={(event) => {
            const el = event.currentTarget
            setClip({
              index: currentIndex,
              elapsed: el.currentTime * 1000,
              total: Number.isFinite(el.duration) ? el.duration * 1000 : 30_000,
            })
          }}
          onEnded={() => {
            setPlaying(false)
            next()
          }}
        />
      ) : null}

      <div className="st-deck">
        <div className="st-np">
          <div className="st-np-row">
            <button
              type="button"
              className="st-np-case focus-ring"
              aria-label={running ? t("pause") : t("play")}
              onClick={arm(toggle)}
            >
              <Case track={track} size={76} out spinning={running} />
            </button>
            <div key={track.id} className="st-enter st-np-words">
              <p className="text-heading-md m-0 truncate font-serif text-[var(--fg-primary)]">
                {track.name}
              </p>
              <p className="text-mono-sm m-0 truncate font-mono text-[var(--fg-secondary)]">
                {track.artist}
              </p>
              <p className="text-mono-xs m-0 truncate font-mono text-[var(--fg-muted)]">
                <span aria-hidden>
                  {track.year ? `${track.album} · ${track.year}` : track.album}
                </span>
                <span className="sr-only">
                  {track.year
                    ? t("albumYear", { album: track.album, year: track.year })
                    : t("album", { album: track.album })}
                </span>
              </p>
            </div>
          </div>

          <div className="st-np-controls">
            <span className="text-mono-xs w-9 font-mono text-[var(--fg-muted)] tabular-nums">
              {minutes(elapsed)}
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                variant="ghost"
                size="icon-sm"
                className="rounded-full"
                aria-label={t("previous")}
                onClick={arm(prev)}
              >
                <SkipBackIcon aria-hidden size={14} weight="fill" />
              </Button>
              <Button
                size="icon-md"
                className="rounded-full"
                aria-label={running ? t("pause") : t("play")}
                onClick={arm(toggle)}
              >
                {running ? (
                  <PauseIcon aria-hidden size={16} weight="fill" />
                ) : (
                  <PlayIcon aria-hidden size={16} weight="fill" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                className="rounded-full"
                aria-label={t("next")}
                onClick={arm(next)}
              >
                <SkipForwardIcon aria-hidden size={14} weight="fill" />
              </Button>
            </div>
            <span className="text-mono-xs w-9 text-right font-mono text-[var(--fg-muted)] tabular-nums">
              {minutes(total)}
            </span>
          </div>

          <div
            className="st-np-progress"
            role="progressbar"
            aria-label={t("progress", { song: track.name, artist: track.artist })}
            aria-valuenow={Math.round(progress * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span style={{ transform: `scaleX(${progress})` }} />
          </div>
        </div>

        <div ref={rack} className="st-rack-scroll">
          <ul className="st-rack" aria-label={t("rack")}>
            {tracks.map((item, i) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="st-rack-slot focus-ring"
                  data-i={i}
                  aria-current={i === currentIndex || undefined}
                  aria-label={
                    i === currentIndex
                      ? running
                        ? t("pause")
                        : t("play")
                      : t("pick", { song: item.name, artist: item.artist })
                  }
                  onClick={arm(() => pick(i))}
                >
                  <Case
                    track={item}
                    size={60}
                    rise
                    out={i === currentIndex}
                    spinning={i === currentIndex && running}
                  />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Tile>
  )
}
