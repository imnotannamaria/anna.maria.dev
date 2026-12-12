import { useTranslations } from "next-intl"
import { BriefcaseIcon } from "@phosphor-icons/react/dist/ssr"
import { Lede, PageLabel } from "@/components/site/page-header"
import { Suspense } from "react"
import { Reveal } from "@/app/components/entrepta/reveal"
import { CAREER_START_YEAR, calcYearsOfExp } from "@/lib/experience"
import { Apps } from "./apps"
import { CAREER } from "./career"
import { Contributions, ContributionsLoading } from "./contributions"
import { History } from "./history"
import { Shortlog, ShortlogLoading } from "./shortlog"
import { STACK } from "./stack-data"
import { Stack } from "./stack"
import "./professional.css"
import { SealSpot, SealStick } from "@/components/site/seal/seals"

export function Professional() {
  const t = useTranslations("professional")
  const career = useTranslations("career")
  const now = new Date()

  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()] as const
  const years = calcYearsOfExp(now)
  // what she is doing now, a job about to begin included: it is already hers
  const ongoing = CAREER.filter((entry) => entry.current)

  return (
    <article className="st-room st-prof">
      <header className="st-prof-header">
        <div className="flex flex-col justify-center gap-4">
          <PageLabel
            icon={<BriefcaseIcon aria-hidden size={13} weight="bold" />}
            label={t("label")}
          />

          <div className="st-seal-beside">
            <Lede className="st-lede-wide">
              {t.rich("lede", {
                b: (words) => (
                  <span className="st-lede-keep text-[var(--fg-primary)]">{words}</span>
                ),
                // the chain of arrows stays on one line: broken in the middle it stops reading as a path
                flow: (words) => <span className="st-lede-flow">{words}</span>,
                // the years are left as the sum, on purpose: the joke is that you do the maths
                now: String(now.getFullYear()),
                since: String(CAREER_START_YEAR),
              })}
            </Lede>
            <SealSpot ids={["since"]} />
          </div>
        </div>

        <dl className="st-prof-now text-mono-sm font-mono">
          <dt className="text-mono-xs tracking-widest text-[var(--fg-muted)] uppercase">
            {t("now")}
          </dt>
          {ongoing.map((entry) => (
            <dd key={entry.id} className="flex min-w-0 items-baseline gap-2">
              <span aria-hidden className="st-prof-dot" data-type={entry.type} />
              <span className="min-w-0">
                <span className="text-[var(--fg-primary)]">{career(`${entry.id}.role`)}</span>
                <span className="text-[var(--fg-muted)]"> · {entry.org}</span>
              </span>
            </dd>
          ))}
        </dl>
      </header>

      <div className="st-prof-bento">
        <Reveal index={0} style={{ gridArea: "history" }}>
          <History entries={CAREER} today={today} careerYears={years} />
        </Reveal>
        <div className="st-prof-stack" style={{ gridArea: "stack" }}>
          <Stack groups={STACK} />
          <SealStick id="pixel" corner="br" index={2} />
        </div>
        <Reveal index={1} style={{ gridArea: "contrib" }}>
          <Suspense fallback={<ContributionsLoading />}>
            <Contributions />
          </Suspense>
        </Reveal>
        <div style={{ gridArea: "apps" }}>
          <Apps />
        </div>
        {/* no entrance: it is the last card, and tall, so waiting for a quarter of it left a
            phone showing what looked like the end of the page */}
        <div style={{ gridArea: "shortlog" }}>
          <Suspense fallback={<ShortlogLoading />}>
            <Shortlog />
          </Suspense>
        </div>
      </div>
    </article>
  )
}
