"use client"

import {
  MusicNotesIcon,
  PauseIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
} from "@phosphor-icons/react"
import { useTranslations } from "next-intl"
import Image from "next/image"
import { useEffect, type CSSProperties } from "react"
import { Button } from "@/app/components/entrepta/button"
import type { SimplifiedTrack } from "@/lib/spotify"
import { useNowPlayingStore } from "@/store/nowPlayingStore"

export function minutes(ms: number): string {
  const total = Math.floor(ms / 1000)
  return `${Math.floor(total / 60)}:${(total % 60).toString().padStart(2, "0")}`
}

/**
 * The same store as today's card, so every option on the board plays the same song. Today's card
 * on the board keeps the clock; picking a CD here is only setting the index (the real card would
 * get a `pick` in the store).
 */
export function useDeck() {
  const store = useNowPlayingStore()
  useEffect(() => {
    if (useNowPlayingStore.getState().status === "idle") void store.load()
  }, [store])
  const pick = (index: number) => {
    if (index === store.currentIndex) store.toggle()
    else useNowPlayingStore.setState({ currentIndex: index, elapsedMs: 0, running: true })
  }
  return { ...store, track: store.tracks[store.currentIndex], pick }
}

/** A CD in its jewel case: the cover under the plastic, the hinge on the left, the disc behind. */
export function Case({
  track,
  size,
  out = false,
  spinning = false,
}: {
  track: SimplifiedTrack | undefined
  size: number
  out?: boolean
  spinning?: boolean
}) {
  return (
    <span
      className="st-cd"
      data-out={out || undefined}
      data-spinning={spinning || undefined}
      style={{ "--s": `${size}px` } as CSSProperties}
    >
      <span className="st-cd-disc" aria-hidden />
      <span className="st-cd-case">
        <MusicNotesIcon aria-hidden size={size / 4} />
        {track?.coverUrl ? (
          <Image
            key={track.id}
            src={track.coverUrl}
            alt=""
            fill
            sizes={`${size * 2}px`}
            unoptimized
          />
        ) : null}
        <span className="st-cd-hinge" aria-hidden />
        <span className="st-cd-gloss" aria-hidden />
      </span>
    </span>
  )
}

/** What is playing: the case with its disc out, the song, the controls and the time. */
export function NowPlaying({ compact = false }: { compact?: boolean }) {
  const t = useTranslations("person.playlist")
  const { track, running, toggle, next, prev, elapsedMs, status } = useDeck()
  const total = track?.durationMs ?? 0
  const progress = total ? Math.min(elapsedMs / total, 1) : 0
  return (
    <div className="st-np" data-compact={compact || undefined}>
      <div className="st-np-row">
        <Case track={track} size={compact ? 76 : 96} out spinning={running} />
        <div key={track?.id} className="st-enter st-np-words">
          <p className="text-heading-md m-0 truncate font-serif text-[var(--fg-primary)]">
            {track?.name ?? (status === "error" ? t("error") : t("loading"))}
          </p>
          <p className="text-mono-sm m-0 truncate font-mono text-[var(--fg-secondary)]">
            {track?.artist ?? ""}
          </p>
          {track?.year ? (
            <p className="text-mono-xs m-0 truncate font-mono text-[var(--fg-muted)]">
              {track.album} · {track.year}
            </p>
          ) : null}
        </div>
      </div>
      <div className="st-np-controls">
        <span className="text-mono-xs w-9 font-mono text-[var(--fg-muted)] tabular-nums">
          {minutes(elapsedMs)}
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon-sm"
            className="rounded-full"
            aria-label={t("previous")}
            onClick={prev}
          >
            <SkipBackIcon aria-hidden size={14} weight="fill" />
          </Button>
          <Button
            size="icon-md"
            className="rounded-full"
            aria-label={running ? t("pause") : t("play")}
            onClick={toggle}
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
            onClick={next}
          >
            <SkipForwardIcon aria-hidden size={14} weight="fill" />
          </Button>
        </div>
        <span className="text-mono-xs w-9 text-right font-mono text-[var(--fg-muted)] tabular-nums">
          {minutes(total)}
        </span>
      </div>
      <span className="st-np-progress" aria-hidden>
        <span style={{ transform: `scaleX(${progress})` }} />
      </span>
    </div>
  )
}
