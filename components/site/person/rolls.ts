import type { StaticImageData } from "next/image"
import selfie from "@/components/site/person/photos/01-selfie.jpg"
import abimaela from "@/components/site/person/photos/02-abimaela.jpg"
import palms from "@/components/site/person/photos/03-palm-trees.jpg"
import lunch from "@/components/site/person/photos/04-lunch.jpg"
import glasses from "@/components/site/person/photos/05-glasses.jpg"
import burger from "@/components/site/person/photos/06-burger.jpg"
import snout from "@/components/site/person/photos/07-abimaela-close.jpg"
import bed from "@/components/site/person/photos/08-abimaela-bed.jpg"
import desk from "@/components/site/person/photos/09-selfie-desk.jpg"
import little from "@/components/site/person/photos/10-little-me.jpg"

/**
 * Three piles: me, food and Abimaela. Each photo carries the key of its description and of its
 * caption in the messages, and the emoji drawn before the caption (the same in both languages).
 * Out of the camera roll's file so the home, a server component, can read it too.
 */
export const ROLLS = {
  anna: [
    { src: selfie, alt: "selfie", emoji: "💜" },
    { src: desk, alt: "desk", emoji: "💻" },
    { src: palms, alt: "palms", emoji: "🌴" },
    { src: little, alt: "little", emoji: "🤘" },
    { src: glasses, alt: "glasses", emoji: "👓" },
  ],
  food: [
    { src: lunch, alt: "lunch", emoji: "🍽️" },
    { src: burger, alt: "burger", emoji: "🍔" },
  ],
  abimaela: [
    { src: abimaela, alt: "abimaela", emoji: "🐾" },
    { src: bed, alt: "bed", emoji: "💤" },
    { src: snout, alt: "snout", emoji: "🔍" },
  ],
} as const satisfies Record<string, { src: StaticImageData; alt: string; emoji: string }[]>

export type Roll = keyof typeof ROLLS
export type Photo = (typeof ROLLS)[Roll][number]
