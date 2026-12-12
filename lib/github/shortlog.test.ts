import { describe, expect, it } from "vitest"
import { ago, toShortlog, windowStart, type GraphQLShortlog } from "./shortlog"
import { SHORTLOG_DAYS, SHORTLOG_ROWS } from "./shortlog-constants"

const LOGIN = "imnotannamaria"
const NOW = Date.parse("2026-12-02T12:00:00Z")

type Commit = { message: string; date: string; login?: string }
type Repo = {
  name: string
  owner?: string
  commits: number
  isPrivate?: boolean
  history?: Commit[] | null
}

function response(repos: (Repo | null)[], restricted = 0): GraphQLShortlog {
  return {
    user: {
      contributionsCollection: {
        restrictedContributionsCount: restricted,
        commitContributionsByRepository: repos.map((repo) => ({
          contributions: { totalCount: repo?.commits ?? 3 },
          repository: repo && {
            name: repo.name,
            url: `https://github.com/${repo.owner ?? LOGIN}/${repo.name}`,
            isPrivate: repo.isPrivate ?? false,
            owner: { login: repo.owner ?? LOGIN },
            defaultBranchRef:
              repo.history === null
                ? null
                : {
                    target: {
                      history: {
                        nodes: (repo.history ?? []).map((c) => ({
                          messageHeadline: c.message,
                          committedDate: c.date,
                          url: `https://github.com/x/commit/${c.message.length}`,
                          author: { user: { login: c.login ?? LOGIN } },
                        })),
                      },
                    },
                  },
          },
        })),
      },
    },
  }
}

describe("ago", () => {
  it("says hours under a day and days after, never less than an hour", () => {
    expect(ago("2026-12-02T11:59:00Z", NOW)).toBe("1h")
    expect(ago("2026-12-02T09:00:00Z", NOW)).toBe("3h")
    expect(ago("2026-11-14T12:00:00Z", NOW)).toBe("18d")
  })
})

describe("windowStart", () => {
  it("starts at UTC midnight, so one day's requests share a cache key", () => {
    expect(windowStart(NOW)).toBe(windowStart(NOW + 3_600_000))
    const start = new Date(windowStart(NOW))
    expect(start.getUTCHours()).toBe(0)
    expect(Date.UTC(2026, 11, 2) - start.getTime()).toBe(SHORTLOG_DAYS * 86_400_000)
  })
})

describe("toShortlog", () => {
  it("lists every public repo, hers or not, busiest first", () => {
    const log = toShortlog(
      response([
        { name: "entrepta", commits: 4 },
        { name: "react-email", owner: "resend", commits: 2 },
        { name: "anna.maria.dev", commits: 9 },
      ]),
      [],
      LOGIN,
      NOW,
    )
    expect(log.rows.map((r) => r.id)).toEqual([
      `${LOGIN}/anna.maria.dev`,
      `${LOGIN}/entrepta`,
      "resend/react-email",
    ])
    expect(log.rows.map((r) => r.owner)).toEqual([null, null, "resend"])
    expect(log.total).toBe(15)
    expect(log.repos).toBe(3)
  })

  it("links a repo to its project page by the frontmatter URL, case and slash aside", () => {
    const log = toShortlog(
      response([
        { name: "no-match", commits: 2 },
        { name: "mac-setup", commits: 1 },
      ]),
      [{ slug: "nomatch", github: "https://github.com/ImNotAnnaMaria/No-Match/" }],
      LOGIN,
      NOW,
    )
    expect(log.rows.map((r) => r.project)).toEqual(["nomatch", null])
  })

  it("keeps private repos out of the rows and counts them with the restricted ones", () => {
    const log = toShortlog(
      response(
        [
          { name: "secret", commits: 30, isPrivate: true },
          { name: "entrepta", commits: 4 },
        ],
        10,
      ),
      [],
      LOGIN,
      NOW,
    )
    expect(log.rows.map((r) => r.name)).toEqual(["entrepta"])
    expect(log.total).toBe(4)
    expect(log.private).toBe(40)
  })

  it("draws the first rows and counts the rest on one line", () => {
    const repos = Array.from({ length: SHORTLOG_ROWS + 2 }, (_, i) => ({
      name: `repo-${i}`,
      commits: 20 - i,
    }))
    const log = toShortlog(response(repos), [], LOGIN, NOW)
    expect(log.rows).toHaveLength(SHORTLOG_ROWS)
    const rest = repos.slice(SHORTLOG_ROWS).reduce((sum, r) => sum + r.commits, 0)
    expect(log.more).toEqual({ repos: 2, commits: rest })
    expect(log.total).toBe(repos.reduce((sum, r) => sum + r.commits, 0))
  })

  it("takes her last commit, skipping merges, releases and anyone else's", () => {
    const log = toShortlog(
      response([
        {
          name: "entrepta",
          commits: 3,
          history: [
            { message: "Merge pull request #9", date: "2026-12-02T10:00:00Z" },
            { message: "fix: theirs", date: "2026-12-02T09:00:00Z", login: "someone" },
            { message: "chore: version packages", date: "2026-12-02T08:00:00Z" },
            { message: "fix(card): the label keeps its icon", date: "2026-12-01T12:00:00Z" },
          ],
        },
      ]),
      [],
      LOGIN,
      NOW,
    )
    expect(log.rows[0].latest).toMatchObject({
      message: "fix(card): the label keeps its icon",
      ago: "1d",
    })
  })

  it("keeps a row whose history can't be read, without its last commit", () => {
    const log = toShortlog(
      response([{ name: "renamed", commits: 2, history: null }, null]),
      [],
      LOGIN,
      NOW,
    )
    expect(log.rows).toHaveLength(1)
    expect(log.rows[0].latest).toBeNull()
  })

  it("drops a repository whose address is not GitHub's, since it would become an href", () => {
    const data = response([{ name: "entrepta", commits: 2 }])
    const entry = data.user!.contributionsCollection.commitContributionsByRepository[0]
    entry.repository!.url = "javascript:alert(1)"
    expect(toShortlog(data, [], LOGIN, NOW).rows).toEqual([])
  })

  it("is a month with no rows, not a failure, when nothing public moved", () => {
    const log = toShortlog(response([], 12), [], LOGIN, NOW)
    expect(log).toMatchObject({ rows: [], total: 0, repos: 0, private: 12 })
  })
})
