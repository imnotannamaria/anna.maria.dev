"use client"

import { RequiredMark } from "@/components/site/required-mark"
import { MESSAGE_MAX, contactSchema } from "@/lib/contact-schema"
import { LinkedinLogoIcon, PaperPlaneTiltIcon } from "@phosphor-icons/react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useTranslations } from "next-intl"
import { useState, type FormEvent, type ReactNode } from "react"
import { siGithub, siGmail, siX } from "simple-icons"
import { Button } from "@/app/components/entrepta/button"
import { Cat, pet } from "@/components/site/abimaela/abimaela"
import { channelLinks, type ChannelId, type Channels } from "@/components/site/channels"
import { Dock, type DockItem } from "@/components/site/dock"
import { Plate } from "@/components/site/plate"
import { SealStick } from "@/components/site/seal/seals"

/** The contact form as a postcard, and the channels as a dock. */

type Phase = "writing" | "sending" | "sent" | "error"
/** The three things a visitor writes. */
type Field = "name" | "email" | "message"

const WAIT = 1100

function Glyph({ path, color }: { path: string; color: string }) {
  return (
    <svg viewBox="0 0 24 24" fill={color} aria-hidden>
      <path d={path} />
    </svg>
  )
}

export function dockChannels(channels: Channels): DockItem[] {
  const stripProtocol = (url: string) => url.replace(/^https?:\/\//, "")
  const icons: Record<ChannelId, ReactNode> = {
    email: (
      <Plate>
        <Glyph path={siGmail.path} color={`#${siGmail.hex}`} />
      </Plate>
    ),
    linkedin: (
      <Plate background="#0a66c2">
        <LinkedinLogoIcon aria-hidden weight="fill" />
      </Plate>
    ),
    github: (
      <Plate>
        <Glyph path={siGithub.path} color={`#${siGithub.hex}`} />
      </Plate>
    ),
    x: (
      <Plate tone="dark">
        <Glyph path={siX.path} color="#ffffff" />
      </Plate>
    ),
  }
  return channelLinks(channels).map(({ id, name, value, href }) => ({
    name,
    what: id === "email" ? value : stripProtocol(value),
    href,
    copy: value,
    icon: icons[id],
  }))
}

/**
 * The card has four phases: writing, sending, sent and error. Sending stamps the postmark and
 * flies the card away; sent shows a receipt with a drawn check; error shakes the card and stamps
 * "return to sender".
 *
 * It posts to /api/contact (Resend). Three things can come back, and the card tells them apart:
 * a field the server refused goes back to writing with the reason; a failure on my side and a
 * failure of the network both end in "return to sender", each with its own line, and the
 * message stays in the card either way.
 */
export function Postcard({ channels }: { channels: Channels }) {
  const t = useTranslations("contact")
  const reduce = useReducedMotion() ?? false
  const [phase, setPhase] = useState<Phase>("writing")
  // what to say under the card: a field to fix, or why it came back
  const [problem, setProblem] = useState<string | null>(null)
  // which field the problem is in, so it is marked and gets the cursor
  const [wrong, setWrong] = useState<Field | null>(null)
  const [written, setWritten] = useState(0)
  // whether the three fields would pass the schema now: the button shows it before any click
  const [ready, setReady] = useState(false)
  const check = (form: HTMLFormElement) => {
    const data = new FormData(form)
    setReady(
      contactSchema.safeParse({
        name: data.get("name"),
        email: data.get("email"),
        message: data.get("message"),
      }).success,
    )
  }

  // the schema and the server say which field is wrong; the words for it are in the page's language
  const isField = (field: string | undefined): field is Field =>
    field === "name" || field === "email" || field === "message"
  const worded = (field: string | undefined) => (isField(field) ? t(`errors.${field}`) : null)
  /** Says what is wrong with a field, marks it and puts the cursor in it. */
  const refuse = (form: HTMLFormElement, field: string | undefined, fallback: string) => {
    setProblem(worded(field) ?? fallback)
    setWrong(isField(field) ? field : null)
    if (isField(field)) form.querySelector<HTMLElement>(`[name="${field}"]`)?.focus()
    setPhase("writing")
  }

  const onSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (phase === "sending") return
    const card = event.currentTarget
    const form = new FormData(card)
    const parsed = contactSchema.safeParse({
      name: form.get("name"),
      email: form.get("email"),
      message: form.get("message"),
    })
    // The schema is the only validation, on purpose: the form is `noValidate`, so the browser's
    // own bubble ("Please fill out this field"), in its own language and style, never shows.
    if (!parsed.success) return refuse(card, String(parsed.error.issues[0]?.path[0]), t("check"))

    setProblem(null)
    setWrong(null)
    setPhase("sending")
    // the stamp gets its moment even when the answer is instant
    const stamp = new Promise((done) => setTimeout(done, WAIT))
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // `website` is the honeypot: a person never sees the field, a bot fills it
        body: JSON.stringify({ ...parsed.data, website: form.get("website") ?? "" }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        fieldErrors?: Record<string, string[] | undefined>
      }
      await stamp
      if (res.ok) {
        pet.notify("sent")
        return setPhase("sent")
      }
      if (res.status === 400) {
        const first = Object.entries(body.fieldErrors ?? {}).find(([, list]) => list?.length)
        return refuse(card, first?.[0], t("notRight"))
      }
      // too many in a row is not a failure of mine or of the card: it says so, and to wait
      setProblem(t(res.status === 429 ? "tooMany" : "failed"))
      setPhase("error")
      pet.notify("mailFailed")
    } catch {
      await stamp
      setProblem(t("offline"))
      setPhase("error")
      pet.notify("mailFailed")
    }
  }
  const stamped = phase !== "writing"

  const animate =
    phase === "error" && !reduce
      ? { opacity: 1, y: 0, x: [0, -14, 13, -10, 9, -5, 4, 0] }
      : phase === "sending" && !reduce
        ? { opacity: 1, x: 0, y: [0, 3, 0] }
        : { opacity: 1, x: 0, y: 0 }
  const transition = reduce
    ? { duration: 0 }
    : phase === "error"
      ? { duration: 0.55, ease: "easeInOut" as const }
      : phase === "sending"
        ? { duration: 0.28, delay: 0.14 }
        : { type: "spring" as const, stiffness: 260, damping: 24 }

  return (
    <div className="flex flex-col gap-8">
      <div className="st-ct-stage">
        <AnimatePresence mode="wait" initial={false}>
          {phase === "sent" ? (
            <motion.div
              key="receipt"
              className="st-ct-receipt"
              role="status"
              initial={{ opacity: 0, y: reduce ? 0 : 28, scale: reduce ? 1 : 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={
                reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 22 }
              }
            >
              <svg viewBox="0 0 96 96" className="st-ct-seen" aria-hidden>
                <circle cx="48" cy="48" r="44" />
                <circle cx="48" cy="48" r="34" />
                <motion.path
                  d="M32 49l11 11 22-24"
                  initial={{ pathLength: reduce ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 0.25 }}
                />
              </svg>
              <p className="text-display-md font-serif text-[var(--fg-primary)]">
                {t("sentTitle")}
              </p>
              <p className="text-body-md font-sans text-[var(--fg-secondary)]">{t("sentBody")}</p>
              <Button
                variant="secondary"
                onClick={() => {
                  setProblem(null)
                  setWritten(0)
                  setReady(false)
                  setPhase("writing")
                }}
              >
                {t("another")}
              </Button>
            </motion.div>
          ) : (
            <motion.form
              key="card"
              onSubmit={onSend}
              onInput={(event) => check(event.currentTarget)}
              noValidate
              className="st-ct-postal"
              data-phase={phase}
              initial={{ opacity: 0, y: reduce ? 0 : 20 }}
              animate={animate}
              transition={transition}
              exit={
                reduce
                  ? { opacity: 0, transition: { duration: 0 } }
                  : {
                      x: [0, -22, 260],
                      y: [0, 6, -190],
                      rotate: [0, -2.5, 11],
                      scale: [1, 1, 0.9],
                      opacity: [1, 1, 0],
                      transition: {
                        duration: 0.66,
                        times: [0, 0.3, 1],
                        ease: ["easeOut", "easeIn"],
                      },
                    }
              }
            >
              <SealStick id="pe" corner="bl" />
              <p aria-hidden className="st-ct-title text-mono-xs font-mono">
                {t("postCard")}
              </p>

              <div className="st-ct-front">
                <label
                  htmlFor="postal-message"
                  className="text-mono-xs font-mono tracking-widest text-[var(--fg-muted)] uppercase"
                >
                  {t("greetings")}
                  <RequiredMark />
                </label>
                <textarea
                  id="postal-message"
                  name="message"
                  placeholder={t("messagePlaceholder")}
                  aria-required
                  aria-invalid={wrong === "message" || undefined}
                  aria-describedby="postal-count"
                  maxLength={MESSAGE_MAX}
                  className="st-ct-message font-serif"
                  onInput={(event) => {
                    // the card grows with the text instead of scrolling inside it, so every line
                    // of writing stays on a ruled line
                    const field = event.currentTarget
                    field.style.height = "auto"
                    field.style.height = `${field.scrollHeight}px`
                    setWritten(field.value.length)
                    if (phase === "error") setPhase("writing")
                    setProblem(null)
                    setWrong(null)
                  }}
                />
                <p
                  id="postal-count"
                  className="st-ct-count text-mono-xs m-0 font-mono"
                  data-full={written >= MESSAGE_MAX || undefined}
                >
                  {t("count", { n: written, max: MESSAGE_MAX })}
                </p>
              </div>

              <div className="st-ct-back">
                <div className="st-ct-corner" aria-hidden>
                  {stamped ? (
                    <motion.svg
                      viewBox="0 0 150 76"
                      className="st-ct-postmark"
                      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.9, rotate: -22 }}
                      animate={{ opacity: 0.8, scale: 1, rotate: -9 }}
                      transition={
                        reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 20 }
                      }
                    >
                      <circle cx="38" cy="38" r="34" />
                      <circle cx="38" cy="38" r="24" />
                      <path d="M76 22q9-7 18 0t18 0 18 0 18 0M76 38q9-7 18 0t18 0 18 0 18 0M76 54q9-7 18 0t18 0 18 0 18 0" />
                      <text
                        x="38"
                        y="35"
                        textAnchor="middle"
                        textLength="40"
                        lengthAdjust="spacingAndGlyphs"
                      >
                        PERNAMBUCO
                      </text>
                      <text x="38" y="47" textAnchor="middle">
                        PE · BR
                      </text>
                    </motion.svg>
                  ) : null}

                  <span className="st-ct-stamp">
                    <span>
                      <Cat height={52} />
                    </span>
                    <small className="font-mono">{t("stampCountry")}</small>
                  </span>
                </div>

                <p className="st-ct-address">
                  <span className="text-mono-xs font-mono tracking-widest text-[var(--fg-muted)] uppercase">
                    {t("to")}
                  </span>
                  <span className="text-heading-lg font-serif text-[var(--fg-primary)]">
                    Anna Maria
                  </span>
                  <span className="text-mono-sm font-mono text-[var(--fg-secondary)]">
                    Pernambuco
                  </span>
                  <span className="text-mono-sm font-mono text-[var(--fg-secondary)]">
                    {t("country")}
                  </span>
                </p>

                {/* the honeypot: off-screen and out of the tab order, so only a bot fills it */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden
                  className="sr-only"
                />
                <div className="st-ct-sender">
                  <span className="text-mono-xs font-mono tracking-widest text-[var(--fg-muted)] uppercase">
                    {t("from")}
                    <RequiredMark />
                  </span>
                  <input
                    name="name"
                    aria-label={t("yourName")}
                    placeholder={t("namePlaceholder")}
                    aria-required
                    aria-invalid={wrong === "name" || undefined}
                    onInput={() => setWrong(null)}
                    className="text-mono-md font-mono"
                  />
                  <input
                    name="email"
                    type="email"
                    aria-label={t("yourEmail")}
                    placeholder={t("emailPlaceholder")}
                    aria-required
                    aria-invalid={wrong === "email" || undefined}
                    onInput={() => setWrong(null)}
                    className="text-mono-md font-mono"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-mono-sm min-h-5 font-mono" role="alert">
                    {problem && phase !== "sending" ? (
                      <span className="text-[var(--status-error-fg)]">{problem}</span>
                    ) : null}
                  </p>
                  <Button
                    type="submit"
                    loading={phase === "sending"}
                    aria-disabled={!ready || undefined}
                    className="st-ct-send"
                  >
                    {phase === "error" ? t("tryAgain") : t("post")}
                    <PaperPlaneTiltIcon aria-hidden size={15} weight="bold" />
                  </Button>
                </div>
              </div>

              <AnimatePresence>
                {phase === "error" ? (
                  <motion.span
                    key="returned"
                    aria-hidden
                    className="st-ct-returned font-mono"
                    initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 2.4, rotate: -24 }}
                    animate={{ opacity: 1, scale: 1, rotate: -11 }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    transition={
                      reduce
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 460, damping: 17, delay: 0.3 }
                    }
                  >
                    {t("returned")}
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="text-mono-xs text-center font-mono tracking-widest text-[var(--fg-muted)] uppercase">
          {t("orHere")}
        </h2>
        <Dock label={t("channels")} items={dockChannels(channels)} />
      </div>
    </div>
  )
}
