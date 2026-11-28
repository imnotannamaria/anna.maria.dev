import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PersonLab } from "@/components/site/lab/person/person-lab"
import { readSky } from "@/components/site/lab/person/sky-data"
import { Stickers } from "@/components/site/person/stickers"
import { Things } from "@/components/site/person/things"
import { Weather } from "@/components/site/person/weather"
import { pageLocale, type LocaleParams } from "@/lib/i18n/page"

/**
 * Throwaway discovery: /person with more life. Three options for each of the three cards Anna
 * named (stickers, everyday things, the weather) against today's, and one bold direction for the
 * whole page. Dev only, deleted once she picks.
 */
export const metadata: Metadata = { robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function Page({ params }: LocaleParams) {
  await pageLocale(params)
  if (process.env.NODE_ENV === "production") notFound()
  const sky = await readSky()
  return (
    <PersonLab
      sky={sky}
      current={{ stickers: <Stickers />, things: <Things />, weather: <Weather /> }}
    />
  )
}
