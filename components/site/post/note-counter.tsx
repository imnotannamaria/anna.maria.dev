"use client"

import { motion, useInView, useReducedMotion } from "motion/react"
import { useTranslations } from "next-intl"
import { useEffect, useRef, useState } from "react"

const KEY = (slug: string) => `st-note-reader:${slug}`
/** One request per note per page load, even when an effect runs twice (React's dev check). */
const asked = new Map<string, Promise<number | null>>()

/**
 * The end of a note: "you are the 212th person to read this". A visitor is counted once per
 * note, when they reach its end: the number the server hands back is kept in their browser and
 * shown again on every later visit, without asking. Nothing about them is sent or stored on the
 * server. Without a database, or with storage blocked, the line is simply not there.
 */
export function NoteCounter({ slug }: { slug: string }) {
  const t = useTranslations("notes")
  const reduce = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)
  const reached = useInView(root, { once: true, margin: "0px 0px -10% 0px" })
  const [n, setN] = useState<number | null | undefined>(undefined)

  useEffect(() => {
    if (!reached) return
    let kept = 0
    try {
      kept = Number(window.localStorage.getItem(KEY(slug))) || 0
    } catch {
      // storage blocked: count, but nothing to remember it by
    }
    // the number they were given before, or a new one from the server; both land the same way
    const number: Promise<number | null> =
      kept > 0
        ? Promise.resolve(kept)
        : (asked.get(slug) ??
          fetch(`/api/v1/notes/${encodeURIComponent(slug)}/view`, { method: "POST" })
            .then((res) => (res.ok ? (res.json() as Promise<{ n: number }>) : null))
            .then((body) => {
              if (!body) return null
              try {
                window.localStorage.setItem(KEY(slug), String(body.n))
              } catch {
                // nothing to do: next time they count again
              }
              return body.n
            })
            .catch(() => null))
    if (kept === 0) asked.set(slug, number)
    let live = true
    void number.then((value) => {
      if (live) setN(value)
    })
    return () => {
      live = false
    }
  }, [reached, slug])

  return (
    <div ref={root} className="st-nc" aria-live="polite">
      {typeof n === "number" ? (
        <motion.p
          className="st-nc-pill text-body-lg m-0 font-sans"
          initial={reduce ? false : { opacity: 0, y: 10, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="st-nc-ring" aria-hidden>
            <i />
          </span>
          {t.rich("reader", {
            n,
            b: (words) => <strong className="st-nc-n">{words}</strong>,
          })}
        </motion.p>
      ) : n === undefined && reached ? (
        <p className="st-nc-pill st-nc-wait m-0" aria-hidden>
          <span />
        </p>
      ) : null}
    </div>
  )
}
