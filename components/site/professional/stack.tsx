"use client"

import { useTranslations } from "next-intl"
import { CursorClickIcon, StackIcon } from "@phosphor-icons/react"
import { Hint } from "@/components/site/hint"
import { BrandMark } from "@/components/site/brand-mark"
import { Tile } from "@/components/site/tile"
import { BrowserWindow } from "@/components/site/window"
import type { Group } from "./stack-data"

/** A group's id, as written in the data, to the key of its name in the messages. */
const GROUP_KEY = {
  languages: "languages",
  frontend: "frontend",
  backend: "backend",
  databases: "databases",
  "ai / llm": "ai",
  "devops · cloud": "devops",
  "testing · quality": "testing",
  "email · design": "email",
} as const

/**
 * The stack as Anna's own package.json, in an editor: a line number in the gutter, the groups as
 * keys and the tools as strings, and a tool's mark in the margin while the pointer is on its
 * line. No versions: "years using it" is not something the data knows.
 *
 * The file is drawn for the eye and hidden from a screen reader, which gets the same groups as
 * plain lists instead of a reading of brackets and quotes.
 */
export function Stack({ groups }: { groups: Group[] }) {
  const t = useTranslations("professional")
  const groupName = (id: string) =>
    id in GROUP_KEY ? t(`groups.${GROUP_KEY[id as keyof typeof GROUP_KEY]}`) : id
  const total = groups.reduce((sum, group) => sum + group.techs.length, 0)
  let line = 0
  const n = () => ++line

  return (
    <Tile
      label={t("stackLabel")}
      icon={<StackIcon />}
      note={t("tools", { count: total })}
      size="md"
      className="st-pj-tile"
    >
      <Hint icon={<CursorClickIcon aria-hidden size={13} />}>
        <span>{t("stackHint")}</span>
      </Hint>
      {/* the same window as the projects': the three coloured dots and the address */}
      <BrowserWindow address="anna/package.json" className="st-pj">
        <pre className="st-pj-code text-mono-sm font-mono" aria-hidden>
          <span className="st-pj-line" data-n={n()}>
            {"{"}
          </span>
          <span className="st-pj-line" data-n={n()}>
            {"  "}
            <b>&quot;name&quot;</b>: <i>&quot;anna-maria&quot;</i>,
          </span>
          <span className="st-pj-line" data-n={n()}>
            {"  "}
            <b>&quot;stack&quot;</b>: {"{"}
          </span>
          {groups.map((group, g) => (
            <span key={group.id} className="contents">
              <span className="st-pj-line" data-n={n()}>
                {"    "}
                <b>&quot;{groupName(group.id)}&quot;</b>: [
              </span>
              {group.techs.map((tech, i) => (
                <span key={tech.name} className="st-pj-line st-pj-dep" data-n={n()}>
                  <span className="st-pj-mark">
                    <BrandMark tech={tech} />
                  </span>
                  {"      "}
                  <i>&quot;{tech.name}&quot;</i>
                  {i < group.techs.length - 1 ? "," : ""}
                </span>
              ))}
              <span className="st-pj-line" data-n={n()}>
                {"    "}]{g < groups.length - 1 ? "," : ""}
              </span>
            </span>
          ))}
          <span className="st-pj-line" data-n={n()}>
            {"  }"}
          </span>
          <span className="st-pj-line" data-n={n()}>
            {"}"}
          </span>
        </pre>
        <div className="sr-only">
          {groups.map((group) => (
            <section key={group.id}>
              <h3>{groupName(group.id)}</h3>
              <ul>
                {group.techs.map((tech) => (
                  <li key={tech.name}>{tech.name}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </BrowserWindow>
    </Tile>
  )
}
