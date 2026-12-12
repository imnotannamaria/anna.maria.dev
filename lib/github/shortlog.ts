import "server-only"

import type { CardState } from "@/lib/card-state"
import { SHORTLOG_DAYS, SHORTLOG_ROWS } from "./shortlog-constants"

/** A project page on the site, matched to its repository by the `github` URL in frontmatter. */
export type ShortlogProject = { slug: string; github: string }

export type ShortlogCommit = {
  message: string
  url: string
  /** "3h", "18d". Worked out on the server, per request: see `ago`. */
  ago: string
}

export type ShortlogRow = {
  /** "owner/name", the key a row is told apart by. */
  id: string
  /** The owner, only when it is someone else: her own repos go by their name alone. */
  owner: string | null
  name: string
  url: string
  /** The project page it has on the site, if it has one: the row links there instead. */
  project: string | null
  /** Her commits in the window. */
  commits: number
  /** Her last commit on the default branch, merges and releases skipped. */
  latest: ShortlogCommit | null
}

export type Shortlog = {
  /** Public repositories she committed to in the window, busiest first, at most SHORTLOG_ROWS. */
  rows: ShortlogRow[]
  /** Commits across every public repository, not only the rows drawn. */
  total: number
  /** How many public repositories had a commit of hers in the window. */
  repos: number
  /** The repositories past the rows, and their commits, for the "+ N repos" line. */
  more: { repos: number; commits: number }
  /**
   * Contributions GitHub keeps private: commits to private repos it lets the token see, plus
   * the restricted count it gives for the ones it doesn't. The restricted count is not only
   * commits, so the card calls the whole of it contributions, never commits.
   */
  private: number
}

type GraphQLCommit = {
  messageHeadline: string
  committedDate: string
  url: string
  author: { user: { login: string } | null } | null
}

type GraphQLRepo = {
  name: string
  url: string
  isPrivate: boolean
  owner: { login: string }
  defaultBranchRef: { target: { history?: { nodes: GraphQLCommit[] } } | null } | null
}

export type GraphQLShortlog = {
  user: {
    contributionsCollection: {
      restrictedContributionsCount: number
      commitContributionsByRepository: {
        contributions: { totalCount: number }
        repository: GraphQLRepo | null
      }[]
    }
  } | null
}

/**
 * One request: the month's commits per repository, and each repository's recent history for
 * the last commit. `contributionsCollection` lists every repository she committed to, hers or
 * anyone's, so no list of repos is kept here.
 *
 * Ten commits of history, not more: measured, her last commit was first or second in every
 * repository, and twenty took the response from 17 KB to 28 KB for no row it changed. The
 * time is the collection's (about 0.9s either way), not the history's.
 *
 * `to` is left out: GitHub fills it with now.
 */
const QUERY = `
  query ($login: String!, $from: DateTime!) {
    user(login: $login) {
      contributionsCollection(from: $from) {
        restrictedContributionsCount
        commitContributionsByRepository(maxRepositories: 25) {
          contributions { totalCount }
          repository {
            name url isPrivate owner { login }
            defaultBranchRef { target { ... on Commit { history(first: 10) { nodes {
              messageHeadline committedDate url author { user { login } }
            } } } } }
          }
        }
      }
    }
  }
`

/** Merges and the changesets release commit say nothing about the work. */
const NOISE = /^(Merge (pull request|branch)|chore: version packages)/i

/** How long a regeneration waits for GitHub before drawing the error card instead. */
const TIMEOUT_MS = 8000

/** Every href on the card comes from here: GitHub's own addresses, nothing else. */
function isGithubUrl(url: string) {
  return url.startsWith("https://github.com/")
}

function repoKey(url: string) {
  return url.toLowerCase().replace(/\/+$/, "")
}

/**
 * How long ago, as the card prints it: hours under a day, then days. The window is thirty
 * days, so a month needs no unit of its own. On the server, never in the component: a relative
 * time computed on both sides of hydration is a mismatch waiting for a render that straddles
 * the hour. /professional is regenerated at most hourly (the fetch's `revalidate`), so an age
 * can read an hour short, never wrong in the other direction.
 */
export function ago(iso: string, now: number): string {
  const hours = Math.max(1, Math.floor((now - Date.parse(iso)) / 3_600_000))
  return hours < 24 ? `${hours}h` : `${Math.floor(hours / 24)}d`
}

export function toShortlog(
  data: GraphQLShortlog,
  projects: ShortlogProject[],
  login: string,
  now: number,
): Shortlog {
  const collection = data.user?.contributionsCollection
  const byRepo = new Map(projects.map((p) => [repoKey(p.github), p.slug]))
  let privateCommits = 0
  const all: ShortlogRow[] = []

  for (const { contributions, repository: repo } of collection?.commitContributionsByRepository ??
    []) {
    if (!repo || !isGithubUrl(repo.url)) continue
    if (repo.isPrivate) {
      privateCommits += contributions.totalCount
      continue
    }
    const nodes = repo.defaultBranchRef?.target?.history?.nodes ?? []
    const last = nodes.find(
      (n) =>
        n.author?.user?.login.toLowerCase() === login.toLowerCase() &&
        !NOISE.test(n.messageHeadline),
    )
    const mine = repo.owner.login.toLowerCase() === login.toLowerCase()
    all.push({
      id: `${repo.owner.login}/${repo.name}`,
      owner: mine ? null : repo.owner.login,
      name: repo.name,
      url: repo.url,
      project: byRepo.get(repoKey(repo.url)) ?? null,
      commits: contributions.totalCount,
      latest:
        last && isGithubUrl(last.url)
          ? { message: last.messageHeadline, url: last.url, ago: ago(last.committedDate, now) }
          : null,
    })
  }

  // GitHub orders them already, but the card's order is a promise, not a coincidence.
  all.sort((a, b) => b.commits - a.commits)
  const rows = all.slice(0, SHORTLOG_ROWS)
  const rest = all.slice(SHORTLOG_ROWS)

  return {
    rows,
    total: all.reduce((sum, row) => sum + row.commits, 0),
    repos: all.length,
    more: { repos: rest.length, commits: rest.reduce((sum, row) => sum + row.commits, 0) },
    private: privateCommits + (collection?.restrictedContributionsCount ?? 0),
  }
}

/**
 * Start of the window: UTC midnight, SHORTLOG_DAYS ago.
 *
 * Midnight rather than "now minus thirty days", because `from` is in the request body and the
 * body is the cache key. A timestamp to the millisecond made every request a different key,
 * and `revalidate: 3600` would have cached nothing. Rounded to the day, one hour's visitors
 * share one fetch.
 */
export function windowStart(now: number): string {
  const today = new Date(now)
  today.setUTCHours(0, 0, 0, 0)
  return new Date(today.getTime() - SHORTLOG_DAYS * 86_400_000).toISOString()
}

/**
 * The same contract as `getContributions`: a state, never a throw. A month with no public
 * commit is still `ok`, with no rows: the private count is worth saying even then, and
 * `empty` has nowhere to carry it. The card draws its empty body from `rows.length`.
 */
export async function getShortlog(
  login: string,
  projects: ShortlogProject[],
): Promise<CardState<Shortlog>> {
  const token = process.env.GITHUB_TOKEN
  if (!token) return { kind: "error", message: "GITHUB_TOKEN not set" }

  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query: QUERY, variables: { login, from: windowStart(Date.now()) } }),
      next: { revalidate: 3600 },
      // GitHub answers in about a second; a hung request would hold the page's regeneration
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })

    if (!res.ok) {
      console.error(`[shortlog] GitHub responded ${res.status}`)
      return { kind: "error", message: `GitHub responded ${res.status}` }
    }

    const json = await res.json()
    const data = json?.data as GraphQLShortlog | undefined
    if (json.errors) {
      // 200 plus an `errors` array is how GitHub reports a bad login or a spent quota, and
      // also one repository it can't resolve. That last one comes back as a null repository
      // and costs its row, not the card, so only a missing `user` is fatal. The message
      // only: the body echoes the query back.
      console.error("[shortlog] GraphQL error:", json.errors[0]?.message)
      if (!data?.user) return { kind: "error", message: "GraphQL error" }
    }
    if (!data?.user) return { kind: "error", message: "unexpected response" }

    return { kind: "ok", data: toShortlog(data, projects, login, Date.now()) }
  } catch (err) {
    // `err.message`, never the error: a failed fetch can carry its request, and the request
    // carries the Authorization header.
    console.error("[shortlog] fetch failed:", err instanceof Error ? err.message : err)
    return { kind: "error", message: "fetch failed" }
  }
}
