import { useTranslations } from "next-intl"
import { GitCommitIcon, GlobeIcon } from "@phosphor-icons/react/dist/ssr"
import { getShortlog, type Shortlog as ShortlogData } from "@/lib/github/shortlog"
import { SHORTLOG_DAYS } from "@/lib/github/shortlog-constants"
import type { CardState } from "@/lib/card-state"
import { siteConfig } from "@/lib/site-config"
import { getPublishedProjects } from "@/lib/velite"
import { Hint } from "@/components/site/hint"
import { Tile } from "@/components/site/tile"
import { ShortlogBody } from "./shortlog-body"

/**
 * `git shortlog`, back from the v2 home page: her commits to public repositories in the last
 * thirty days, one row per repository, busiest first, with the last commit under each.
 *
 * v2 listed only the repositories that had a page in /projects, and the quiet ones under them.
 * This one lists every public repository she committed to, hers or anyone's; one with a page
 * in /projects links there, the rest go to GitHub. The quiet list is gone with the change of
 * source: a repository with no commit in the window is not in the month's contributions.
 */
function Frame({ state }: { state: CardState<ShortlogData> }) {
  const t = useTranslations("professional.shortlog")
  return (
    <Tile
      label={t("label")}
      icon={<GitCommitIcon />}
      note={t("window", { days: SHORTLOG_DAYS })}
      size="md"
    >
      {/* said once, up front and in every state: what is private is not in the list */}
      <Hint icon={<GlobeIcon aria-hidden size={13} />}>
        <span>{t("publicOnly")}</span>
      </Hint>
      <ShortlogBody state={state} profile={`https://github.com/${siteConfig.githubUser}`} />
    </Tile>
  )
}

export async function Shortlog() {
  // The repository URL is the English file's: a translation never changes the links.
  const projects = getPublishedProjects("en").flatMap((project) =>
    project.github ? [{ slug: project.slug, github: project.github }] : [],
  )
  return <Frame state={await getShortlog(siteConfig.githubUser, projects)} />
}

export function ShortlogLoading() {
  return <Frame state={{ kind: "loading" }} />
}
