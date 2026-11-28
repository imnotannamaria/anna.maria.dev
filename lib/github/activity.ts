import "server-only"

import { getContributions, type ContributionDay } from "./contributions"

export type LastCommit = { at: string; additions: number; deletions: number }
export type Activity = { days: ContributionDay[] | null; commit: LastCommit | null }

/** How many days the footer's strip shows. */
export const ACTIVITY_DAYS = 30

/**
 * The last days of the contribution calendar, oldest first. The same year /professional draws,
 * cached the same hour, so the footer costs no request of its own when that one is warm.
 */
export async function getRecentDays(login: string): Promise<ContributionDay[] | null> {
  const year = await getContributions(login)
  if (year.kind !== "ok") return null
  // the padding cells carry no date: they only square off the grid
  const days = year.data.weeks.flat().filter((day) => day.date)
  return days.slice(-ACTIVITY_DAYS)
}

/**
 * The newest commit on the site's own repository, with its size. Two requests: the list gives
 * the newest sha and its date, the commit gives the lines added and removed. `null` for any
 * failure, which the footer reads as "say nothing about it".
 */
export async function getLastCommit(repo: string): Promise<LastCommit | null> {
  const token = process.env.GITHUB_TOKEN
  const headers: Record<string, string> = { Accept: "application/vnd.github+json" }
  if (token) headers.Authorization = `Bearer ${token}`
  try {
    const list = await fetch(`https://api.github.com/repos/${repo}/commits?per_page=1`, {
      headers,
      next: { revalidate: 600 },
    })
    if (!list.ok) {
      console.error(`[last-commit] GitHub responded ${list.status}`)
      return null
    }
    const [newest] = (await list.json()) as { sha: string }[]
    if (!newest?.sha) return null

    const one = await fetch(`https://api.github.com/repos/${repo}/commits/${newest.sha}`, {
      headers,
      next: { revalidate: 600 },
    })
    if (!one.ok) {
      console.error(`[last-commit] GitHub responded ${one.status}`)
      return null
    }
    const commit = (await one.json()) as {
      commit?: { committer?: { date?: string } }
      stats?: { additions?: number; deletions?: number }
    }
    const at = commit.commit?.committer?.date
    if (!at) return null
    return {
      at,
      additions: commit.stats?.additions ?? 0,
      deletions: commit.stats?.deletions ?? 0,
    }
  } catch (err) {
    // the message only: a thrown fetch error can carry the request, and the request the token
    console.error("[last-commit] fetch failed:", err instanceof Error ? err.message : err)
    return null
  }
}
