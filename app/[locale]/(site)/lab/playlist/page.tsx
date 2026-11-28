import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PlaylistLab } from "@/components/site/lab/playlist/playlist-lab"
import { pageLocale, type LocaleParams } from "@/lib/i18n/page"

/**
 * Throwaway discovery: the playlist card as a shelf of CDs, three ways, against today's. Dev
 * only, deleted once Anna picks.
 */
export const metadata: Metadata = { robots: { index: false, follow: false } }

export default async function Page({ params }: LocaleParams) {
  await pageLocale(params)
  if (process.env.NODE_ENV === "production") notFound()
  return <PlaylistLab />
}
