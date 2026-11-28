"use client"

import Image, { type StaticImageData } from "next/image"
import { useState, type CSSProperties } from "react"
import { cn } from "@/lib/utils"
import "./polaroid.css"

/**
 * A polaroid: a photo on white paper, and a strip under it with a caption in pen (an emoji and a
 * few words) and, in a pile, the photo's number. It develops: milky until the photo has loaded,
 * then the picture comes through, so on a slow network it develops for real.
 */
export function Polaroid({
  src,
  caption,
  emoji,
  count,
  sizes,
  className,
  style,
}: {
  src: StaticImageData
  caption: string
  emoji: string
  /** "2/5", in a pile; left out where there is no pile */
  count?: string
  sizes: string
  className?: string
  style?: CSSProperties
}) {
  const [developed, setDeveloped] = useState(false)
  return (
    <span className={cn("st-polaroid", className)} style={style}>
      <span className="st-polaroid-photo" data-developed={developed || undefined}>
        <Image
          src={src}
          alt=""
          fill
          sizes={sizes}
          className="object-cover"
          onLoad={() => setDeveloped(true)}
        />
      </span>
      <span className="st-polaroid-strip">
        <span className="st-polaroid-pen text-body-md font-serif">
          <span aria-hidden className="st-polaroid-emoji">
            {emoji}
          </span>
          {caption}
        </span>
        {count ? <span className="st-polaroid-count text-mono-xs font-mono">{count}</span> : null}
      </span>
    </span>
  )
}
