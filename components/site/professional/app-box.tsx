"use client"

import { MagnifyingGlassIcon } from "@phosphor-icons/react"
import { Command } from "cmdk"
import { motion, useInView, useReducedMotion } from "motion/react"
import { useTranslations } from "next-intl"
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { Kbd } from "@/app/components/entrepta/kbd"
import type { AppName } from "./app-list"
import "./app-box.css"

export type AppRow = { name: AppName; kind: string; use: string; icon: ReactNode }

/** The groups the box sorts the apps into, by the key of their name in the messages. */
const GROUPS: { id: "code" | "ai" | "work" | "everyday"; apps: AppName[] }[] = [
  { id: "code", apps: ["Cursor", "Ghostty", "OrbStack", "Google Chrome"] },
  { id: "ai", apps: ["Claude", "Grok Bot"] },
  { id: "work", apps: ["Notion", "Granola", "Slack", "Google Calendar"] },
  { id: "everyday", apps: ["Raycast", "Spotify"] },
]

/**
 * The apps as a command box, a launcher fixed on the page: type to filter (by name, kind or how
 * she uses it), arrows to move. Each row is an app with its icon, its name, a line on how she
 * uses it and its kind. The picked row's highlight glides from row to row.
 *
 * cmdk itself, not entrepta's palette: that one draws a ◆ before each group, which the new UI
 * does not use, and it is built to sit in a dialog. This one is a piece of the page.
 */
export function AppBox({ apps }: { apps: AppRow[] }) {
  const t = useTranslations("professional")
  const reduce = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)
  const shown = useInView(root, { once: true, amount: 0.2 })
  const [picked, setPicked] = useState(apps.find((app) => app.name === "Cursor")?.name ?? "")
  const byName = new Map(apps.map((app) => [app.name, app]))
  let index = 0

  // cmdk scrolls the picked row into view when it mounts (`scrollIntoView`, block "nearest"),
  // and that scrolls the page too: /professional opened halfway down, on the contributions,
  // because the box sits at the bottom of the bento. Until the box has been seen, its rows do
  // not scroll anything; from then on the arrow keys keep the picked row in view, as they should.
  useLayoutEffect(() => {
    if (shown) return
    const rows = [
      ...(root.current?.querySelectorAll<HTMLElement>("[cmdk-item], [cmdk-group-heading]") ?? []),
    ]
    rows.forEach((row) => (row.scrollIntoView = () => {}))
    return () => rows.forEach((row) => Reflect.deleteProperty(row, "scrollIntoView"))
  }, [shown])

  return (
    <div ref={root} className="st-ab" data-shown={shown || undefined}>
      <Command
        label={t("apps")}
        loop
        value={picked}
        onValueChange={setPicked}
        className="st-ab-box"
      >
        <div className="st-ab-search">
          <MagnifyingGlassIcon aria-hidden size={16} />
          <Command.Input
            placeholder={t("appsSearch")}
            className="st-ab-input text-mono-md font-mono"
          />
        </div>
        <Command.List className="st-ab-list">
          <Command.Empty className="st-ab-empty text-mono-sm font-mono">
            {t("appsEmpty")}
          </Command.Empty>
          {GROUPS.map((group) => (
            <Command.Group
              key={group.id}
              heading={t(`appGroups.${group.id}`)}
              className="st-ab-group"
            >
              {group.apps.map((name) => {
                const app = byName.get(name)
                if (!app) return null
                const i = index++
                return (
                  <Command.Item
                    key={name}
                    value={name}
                    keywords={[app.kind, app.use]}
                    className="st-ab-row"
                    style={{ "--i": i } as CSSProperties}
                  >
                    {picked.toLowerCase() === name.toLowerCase() ? (
                      <motion.span
                        layoutId="st-ab-picked"
                        className="st-ab-picked"
                        transition={
                          reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 40 }
                        }
                      />
                    ) : null}
                    <span className="st-ab-icon">{app.icon}</span>
                    <span className="st-ab-name text-mono-md font-mono">{app.name}</span>
                    <span className="st-ab-use text-body-md font-sans">{app.use}</span>
                    <span className="st-ab-kind text-mono-sm font-mono">{app.kind}</span>
                  </Command.Item>
                )
              })}
            </Command.Group>
          ))}
        </Command.List>
        <div className="st-ab-foot text-mono-sm font-mono">
          <span className="st-ab-keys">
            <span>
              <Kbd>↑↓</Kbd> {t("appsMove")}
            </span>
            <span>{t("appsFilter")}</span>
          </span>
        </div>
      </Command>
    </div>
  )
}
