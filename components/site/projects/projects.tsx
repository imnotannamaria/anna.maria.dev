import { useLocale, useTranslations } from "next-intl"
import { FolderIcon } from "@phosphor-icons/react/dist/ssr"
import { Lede, PageLabel } from "@/components/site/page-header"
import { getPublishedProjects } from "@/lib/velite"
import { findBrand } from "@/components/site/brand-data"
import { Explorer } from "./explorer"
import type { Project } from "./project"
import "./projects.css"
import { SealSpot } from "@/components/site/seal/seals"

export function Projects() {
  const t = useTranslations("projects")
  const projects: Project[] = getPublishedProjects(useLocale())
    .map((project) => ({
      slug: project.slug,
      title: project.title,
      summary: project.description,
      tags: project.tags,

      techs: project.tags
        .flatMap((tag) => {
          const brand = findBrand(tag)
          return brand ? [{ name: tag, ...brand }] : []
        })
        .slice(0, 3),
      type: project.kind,

      year: project.date.slice(0, 4),
      cover: project.cover ?? null,
      github: project.github ?? null,
      live: project.live ?? null,
      featured: project.featured,
    }))

    .sort((a, b) => Number(b.featured) - Number(a.featured))

  return (
    <article className="st-room st-projects">
      <header className="relative flex flex-col gap-4">
        <SealSpot ids={["shipped"]} corner />
        <PageLabel
          icon={<FolderIcon aria-hidden size={13} weight="bold" />}
          label={t("label")}
          count={projects.length}
        />

        <Lede>
          {t.rich("lede", {
            b: (words) => <span className="text-[var(--fg-primary)]">{words}</span>,
          })}
        </Lede>
      </header>

      <Explorer projects={projects} />
    </article>
  )
}
