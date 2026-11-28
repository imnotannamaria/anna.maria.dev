"use client"

import { useEffect, useState } from "react"

type Item = { id: string; label: string }

/**
 * The note's outline as a rail of dashes, one per section. The section being read is the long,
 * bright dash with its name beside it; the others show their names when the pointer or the
 * keyboard is on the rail. Which section is being read comes from the headings themselves, as
 * they pass the upper part of the screen.
 */
export function NoteOutline({ items, label }: { items: Item[]; label: string }) {
  const [active, setActive] = useState(items[0]?.id ?? null)

  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null)
    if (!headings.length) return
    const observer = new IntersectionObserver(
      (entries) => {
        // the topmost heading inside the band is the section being read
        const seen = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (seen[0]) setActive(seen[0].target.id)
      },
      { rootMargin: "-15% 0px -65% 0px" },
    )
    headings.forEach((heading) => observer.observe(heading))
    return () => observer.disconnect()
  }, [items])

  return (
    <nav className="st-no" aria-label={label}>
      <p className="st-no-head text-mono-xs font-mono">{label}</p>
      <ol className="st-no-rail">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="st-no-item focus-ring"
              aria-current={item.id === active ? "location" : undefined}
              onClick={() => setActive(item.id)}
            >
              <i aria-hidden className="st-no-dash" />
              <span className="st-no-label text-mono-sm font-mono">{item.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
