import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PersonLab } from "@/components/site/lab/person/person-lab"
import { readSky, type Sky } from "@/components/site/lab/person/sky-data"
import { entriesIn } from "@/lib/log/locale"
import { getPublishedEntries } from "@/lib/log/queries"
import { pageLocale, type LocaleParams } from "@/lib/i18n/page"

/**
 * Throwaway discovery, round 2: /person with the cards Anna picked (the Mac lid, the knolling,
 * the live sky), as the bento and as a box. Dev only, deleted once she picks.
 */
export const metadata: Metadata = { robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

const SKIES: Sky[] = ["clear", "clouds", "fog", "rain", "thunder"]
const AT: Record<string, number> = {
  dawn: 5 * 60 + 20,
  noon: 12 * 60,
  dusk: 17 * 60 + 25,
  night: 22 * 60,
}

export default async function Page({
  params,
  searchParams,
}: LocaleParams & { searchParams: Promise<{ sky?: string; at?: string }> }) {
  const locale = await pageLocale(params)
  if (process.env.NODE_ENV === "production") notFound()
  const query = await searchParams
  const [sky, entries] = await Promise.all([readSky(), getPublishedEntries().catch(() => null)])
  const preview = {
    sky: SKIES.find((value) => value === query.sky) ?? null,
    at: query.at ? (AT[query.at] ?? null) : null,
  }
  return (
    <PersonLab
      log={entriesIn(entries, locale)}
      sky={sky}
      preview={preview}
      query={{ sky: query.sky, at: query.at }}
    />
  )
}
