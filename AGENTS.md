# anna.maria.dev

Personal portfolio and open source template for full-stack devs.
Stack: Next.js 16, MDX, Postgres, entrepta design system. Dark first. Two languages.

This is the third version of the site (v3). The second one posed as a code editor, with a
titlebar of tabs and a status bar; none of that is here any more. If a doc, a comment or a test
still talks about the editor chrome, the bento home, `/about`, `/blog`, `/roadmap` or `/piano`,
it is describing the old site.

For setup, fork instructions, and how to add content, see [README.md](README.md). This file covers conventions to follow when writing code here.

---

## Stack

| Layer            | Tech                                                                                                  |
| ---------------- | ----------------------------------------------------------------------------------------------------- |
| Framework        | Next.js 16 (App Router)                                                                               |
| Language         | TypeScript (strict)                                                                                   |
| Styling          | Tailwind CSS v4 + entrepta tokens                                                                     |
| Design system    | entrepta 3.0, copied in by its CLI, no SDK, dark first                                                |
| Languages        | next-intl: English at `/`, Portuguese at `/pt`                                                        |
| Content          | MDX via Velite, with a `pt/` twin of every post and project                                           |
| Animation        | Motion v12, and CSS sprite sheets for the cat                                                         |
| Email            | Resend SDK + React Email                                                                              |
| Syntax highlight | Shiki + rehype-pretty-code                                                                            |
| OG image         | @vercel/og                                                                                            |
| Analytics        | Vercel Analytics                                                                                      |
| SEO              | next-sitemap, `hreflang` and canonical from `lib/metadata.ts`                                         |
| Icons            | Phosphor Icons, simple-icons                                                                          |
| Database         | Postgres (Supabase) via Drizzle ORM: the log, the wall, the memory board, wristkit, the chat's limits |
| API layer        | Hono, mounted at /api/v1                                                                              |
| Admin auth       | WorkOS AuthKit + an email allowlist                                                                   |
| Forms            | zod, always; react-hook-form in the admin                                                             |
| AI               | OpenRouter behind `/api/v1/ai/chat`, with limits in Postgres                                          |
| Files            | Vercel Blob, for the photos on the wall                                                               |
| State            | Zustand, for the playlist's timer                                                                     |
| Deploy           | Vercel                                                                                                |
| Fonts            | Newsreader, JetBrains Mono, Inter, self hosted via next/font                                          |

---

## Design system: entrepta

The site runs on [entrepta](https://entrepta.vercel.app) 3.0. This site is where most of v2 was
built; now it consumes it. entrepta is not a runtime dependency: its CLI copies source in, and three
places are entrepta's rather than the site's:

- `app/components/entrepta/`, written by `npx @entrepta/cli add <name> --overwrite`
- `app/entrepta.css`, the tokens, themes, reset, focus and loading classes
- `lib/utils.ts` (`cn()`), `lib/motion.ts`, `lib/icon.tsx`, `lib/overlay.ts`, `lib/nav.ts`, and the
  hooks `use-theme`, `use-mode`, `use-command-palette`, `use-url-filter`, `use-redact`

A change to any of them belongs in entrepta, then comes back with `add --overwrite`. A local edit
is lost on the next update. What only this site knows stays out of those files: its CSS lives beside
each piece in `components/site/` (and the little that is shared in `app/globals.css`), its helpers
in `lib/format.ts`, and `components/site/frame/` binds entrepta's Sidebar and MobileNav to the
site's routes.

**Never run `entrepta init --overwrite` here.** It rewrites `app/globals.css` whole, which holds
the site's own CSS, and it brings a Google Fonts `@import` that fights
`next/font`. The migration guide's first step assumes a project whose `globals.css` is entrepta's alone; this
one keeps its own CSS there.

**Updating entrepta** is: bump the pinned `@entrepta/registry` devDependency, run
`lib/entrepta-sync.test.ts`, and copy into `app/entrepta.css` what it reports (the output of
`init --themes=all` in a scratch project, minus the fonts). Then `add … --overwrite` the components
in use, commit before it, and read the diff after. The plan behind all this is
[docs/entrepta-v2-plan.md](docs/entrepta-v2-plan.md).

**`lib/format.ts` is the site's, and entrepta 3 ships a file with the same name.** `add` writes
its lib files to `lib/`, so adding anything that depends on entrepta's `format-lib` replaces the
site's `formatDate()`, `slugify()`, `isUuid()` and reading time with entrepta's money and date
formatters, and every import of them breaks. Today that is `amount`, `bar-list`, `calendar`,
`chart`, `contribution-grid`, `date-navigator`, `date-picker`, `delta`, `file-dropzone`,
`filter-builder`, `money-input` and the `use-format` hook. None of them is installed. Before the
first one is, move the site's helpers to a name entrepta does not use.

The contributions calendar stays hand-built, in `components/about/github-calendar.tsx`. It was
moved onto entrepta's `ContributionGrid` during the v3 migration and moved straight back: Anna
prefers her own grid. Don't swap it again without being asked.

**One local edit lives in an entrepta file:** `RAIL_TOOLTIP_OFFSET` in
`app/components/entrepta/sidebar.tsx`, which stands the rail's tooltips 18px off their icons
instead of the Tooltip's default 8, so they clear the rail's border. It is not in entrepta 3.0.0.
Until it is upstream, `add sidebar --overwrite` undoes it.

### Tokens

Defined in `app/entrepta.css`. Primitive colors (zinc, violet, indigo, etc) feed semantic tokens:

```css
:root {
  --bg-canvas: #09090b; /* zinc-950, global background */
  --bg-card: #0b0b0e; /* cards: a hair above the canvas, defined by the border */
  --bg-surface: #18181b; /* zinc-900, what sits above a card: menus, tooltips */
  --bg-overlay: #0e0e10; /* dialogs and the palette */
  --bg-field: var(--bg-overlay); /* inputs */
  --bg-surface-elevated: rgba(39, 39, 42, 0.6);

  --fg-primary: #fafafa; /* zinc-50 */
  --fg-secondary: #a1a1aa; /* zinc-400 */
  --fg-muted: #8a8a92; /* lightened from zinc-500 to clear WCAG AA */
  --fg-brand: #7c6bff; /* violet-500, overridden per theme */
  --fg-brand-hover: #9b8eff; /* violet-400, overridden per theme */

  --border-subtle: #27272a; /* zinc-800 */
  --border-strong: #3f3f46; /* zinc-700 */
}
```

Brand-derived accents (`--border-brand`, `--shadow-brand`, `--fg-brand-glow`) are built with `color-mix()` against `--fg-brand`, so they follow whatever theme is active. Never hardcode the violet hex for a brand accent, always derive it from `--fg-brand` so it reacts to theme changes.

Two inks come with every theme, because neither can be derived from the brand: `--fg-on-brand`
for text on a `--fg-brand` fill, and `--fg-brand-text` for brand-colored text below 24px on the
canvas, a card or the brand tint. `--fg-brand` as body text fails AA in four of the twelve theme ×
mode pairs; it stays for fills, borders, glyphs and text of 24px and up.

### Themes

Only the brand changes between themes: `--fg-brand`, `--fg-brand-hover`, the two inks above, the tint and the ring. Applied via `data-theme` on `<html>` (see `THEMES` in `app/layout.tsx`).

| Theme              | Color            |
| ------------------ | ---------------- |
| entrepta (default) | violet `#7c6bff` |
| blossom            | cherry `#cc2e36` |
| marmalade          | orange `#ff8213` |
| julia              | pink `#e85a8a`   |
| ivy                | green `#35a365`  |
| bosco              | blue `#2563eb`   |

**v3 uses one theme.** The six are still in `app/entrepta.css`, but the new site has no theme
switcher and drops a `data-theme` saved by the old one (`site-frame.tsx`). Light and dark stay,
on the button in the header. Keep deriving accents from `--fg-brand` anyway: the tokens are
entrepta's, and a hardcoded hex is still wrong in light mode.

**Two more colours, wristkit's, in order of use.** Purple (`--fg-brand`) is the site's colour and
the most used. Then green, `--st-green`, for activity and growth as on GitHub: the contributions,
the footer's commit strip, code. Then yellow, `--st-yellow`, for value, and rarely: the stars of a
rating. Both are entrepta's status tokens under a site role, defined in `app/globals.css`; in light
mode they switch to entrepta's darker inks, because the bright fills fall to about 2:1 on white.
A third place for either is a decision, not a commit.

**What the site overrides without editing entrepta.** A piece entrepta draws that the new UI does
not want (the `◆` on a label, the `//` before a field's error, the filled dialog) is hidden or
restyled from the site's CSS, and each override says so in a comment. They are the list of what
goes upstream when entrepta is redone; do not add one without the comment.

---

## Visual identity

### Philosophy

A playground more than a résumé. The site has **three sides**, switched from a pill in the header:

- **Front**: the pages. Home, Anna as a person, Anna as a professional, notes, projects, the wall
  of love, contact, and the log.
- **Back** (`/back`): a terminal over the same content. A file system, `ls`, `cd`, `cat`, `open`.
- **IA** (`/ai`): a chat that answers about Anna and the site, with a model behind layers of limits.

Abimaela, Anna's real cat, lives in the corner as a set of sprite sheets and reacts to what the
visitor does. Everything about her is in [docs/abimaela.md](docs/abimaela.md).

The new UI has rules, and each one was asked for:

- **No `◆` and no `//`.** The old site's two glyphs are gone. A note about how something works is a
  dashed `Hint`, not a comment line.
- **Cards are dashed and unfilled, with an icon in the label**: `Tile` (`components/site/tile.tsx`),
  which is entrepta's Card with that surface. Do not reach for the bare Card on a page.
- **Only entrepta tokens.** No new colour, font or surface. "Freedom to make components" never
  meant changing those.
- **Soft hovers.** No glow following the cursor: `[data-spotlight]` is switched off for the whole
  site.
- **Real things look like things**: a polaroid, a sticker, a strip of tape, a folder, a browser
  window, a dock, a postcard. They are small shared pieces in `components/site/`, listed below.
- **Nothing invented is presented as real.** A number, a quote or a fact on a page is Anna's.
- **The town is not named.** Anna is from Pernambuco; the name of her town does not appear
  anywhere on the site, in either language.

### Typography

| Role           | Font                         | Use                                                             |
| -------------- | ---------------------------- | --------------------------------------------------------------- |
| Display / hero | Newsreader (serif, variable) | Large headings, name, section titles                            |
| UI default     | JetBrains Mono               | Everything that isn't long prose: labels, badges, nav, metadata |
| Long prose     | Inter                        | Bio paragraphs, blog posts, case studies                        |

Mono is the default, not sans. Sans only shows up in long running text.

#### The size scale

Every size comes from `@theme static` in `app/entrepta.css`. There are ten steps and no eleventh:

| Token             | Size / leading | The role it was cut for                              |
| ----------------- | -------------- | ---------------------------------------------------- |
| `text-display-xl` | 80 / 0.95      | The one hero on a page, serif                        |
| `text-display-lg` | 64 / 1         | Page titles, serif                                   |
| `text-display-md` | 40 / 1.1       | Page titles at narrow widths, admin h1, MDX h1       |
| `text-heading-lg` | 24 / 1.3       | Card titles and MDX h2, serif. Also card figures     |
| `text-heading-md` | 18 / 1.4       | MDX h3, entry titles in dense cards, decks           |
| `text-body-lg`    | 16 / 1.6       | Prose: posts, bios, page intros                      |
| `text-body-md`    | 14 / 1.5       | Secondary prose: blurbs, captions, card descriptions |
| `text-mono-md`    | 14 / 1.5       | Mono body: inputs, palette and dropdown items, code  |
| `text-mono-sm`    | 12 / 1.4       | The default UI label: card heads, badges, meta       |
| `text-mono-xs`    | 10 / 1.3       | The smallest label: field labels, group headings     |

Rules, each one paid for:

- **A token sets size and leading, never family.** `font-serif` / `font-sans` / `font-mono`
  stays at the call site, because mono is the default here and prose is the exception — a size
  that dragged a family with it would fight more call sites than it helped. Prefer the token
  whose name matches the family you are using; when the size you need only exists under
  another name, use it anyway and let the call site's `font-*` win.
- **No `text-[Npx]`, and no Tailwind default steps.** `text-xs` is the same 12px as
  `text-mono-sm` and `text-sm` the same 14px as `text-mono-md`; two spellings for one size is
  the ambiguity the scale removes. `lib/type-scale.test.ts` fails on either.
- **A new step belongs in entrepta, registered in its `TYPE_SCALE`.** tailwind-merge cannot
  tell that `text-mono-sm` is a font size, so an unregistered step gets filed as a text colour
  and silently deleted by any arbitrary colour class in the same `cn()` — see the comment in
  `lib/utils.ts`, and `lib/utils.test.ts`. That file is entrepta's, so the step goes upstream
  and comes back with the sync. (Write such a class out in full when you mention it in a doc:
  Tailwind v4 scans Markdown too, so a wildcard inside the brackets compiles to invalid CSS.)
- **No adjacent pair closer than ~25%.** That is why there is no 20 between 18 and 24, and no
  48 between 40 and 64. If two steps are 9% apart, they are one step with two names, and the
  question the scale exists to kill ("13 or 14?") comes straight back.
- **Two exceptions, both deliberate.** A decorative glyph (a `♥`, a star) keeps a numeric inline size, because it is matched optically to the text beside it
  rather than filling a role — they are all 18px and under, which is what the test asserts. And
  a page title may be fluid, `fontSize: clamp(...)`, since a title that scales with the
  viewport is a technique rather than a missing step.

### The frame

`components/site/frame/site-frame.tsx` is the layout of every page: entrepta's `Sidebar`
(labeled, collapsible) on the left, the page in the middle, an island floating over its top, and
the cat in the corner. Below 768px the sidebar gives way to entrepta's `MobileNav` at the bottom.

- **The island** (`island.tsx`): the Front / Back / IA switcher, and four actions: report a bug,
  mute, the other language (a flag), light or dark (the new mode comes down like a curtain).
- **The sides stay mounted.** The terminal and the chat load on the first visit to their address
  and are then only hidden, so a session and a conversation survive a trip to another side.
- **Every page of the Front ends in the footer**, a band as wide as the page area on a brand-tinted ground, with the favicon and who made the site, the pages and the places elsewhere as `ArrowLink` columns, and a game: a memory game whose pairs are
  the pages, a found pair turning into a link; the column of pages is the plain way for anyone who
  would rather not play. The fastest rounds go on a board (`lib/memory`), timed by the server
  and shown once Anna approves the name in `/admin/memory`. Under it all, the signature: the
  license line, "all rights ~~reserved~~ forkable", with a link to fork the site.
- **The screens nobody plans to see** (loading, 404, error, a removed page) are
  `components/site/frame/screen-state.tsx`: the cat doing something about it, except while a
  page loads, when the loading seal bounces around like a DVD screensaver (`frame/dvd.tsx`).
- **A click draws a small burst** where it landed (`click-burst.tsx`), and plays a click.

---

## Folder structure

```
app/
  [locale]/(site)/          every public page, once per language
    page.tsx                 home
    person/ professional/    the two "about" pages
    notes/ projects/         lists and [slug], from MDX
    wall-of-love/ contact/ log/
    back/ ai/                the terminal and the chat
    invite/[token]/          the form behind a wall of love invite
    roadmap/ piano/ components/   removed in v3: each answers only to say so
  admin/                    log, wall and memory board CRUD, its own root layout, English only
  components/entrepta/      entrepta 3.0 components, written by its CLI — don't edit here
  api/
    contact/route.ts        the postcard, via Resend
    og/route.tsx             dynamic OG images
    now-playing/route.ts    the playlist
    auth/callback/route.ts  WorkOS AuthKit callback
    v1/[[...route]]/        the Hono app
    wristkit-sync/route.ts  legacy path, forwards into Hono (delete once the Shortcut moves)
  root-shell.tsx            <html>, fonts, the toaster, the click sound: shared by both layouts
  entrepta.css               entrepta's tokens, scale and themes, synced from @entrepta/registry
  globals.css                the little CSS the whole site shares

proxy.ts                    Next 16's name for middleware: the AuthKit session for /admin and
                            the API, and the language of a page (lib/i18n/locales.ts)

content/
  blog/*.mdx     blog/pt/*.mdx        the notes, and their Portuguese
  projects/*.mdx projects/pt/*.mdx

messages/
  en.json pt.json           every sentence of the UI, in both languages

components/
  site/                     the site: one folder per page, plus the shared pieces
    frame/                  the frame, the island, the screen states
    abimaela/               the cat: sheets, events, the component
    home/ person/ professional/ notes/ post/ projects/ project/ wall/ contact/ log/
    terminal/ ai/ bug/ footer/
    tile, hint, page-header, window, folder, dock, plate, tape, polaroid, sticker, …
  admin/                    forms, tables, delete dialogs
  wall/                     the invite form and its closed states
  wristkit/                 the Apple Watch activity card (wristkit's markup, marked `SITE:`)
  about/ blog/ log/ ui/     four leftovers still in use: the contributions calendar, the MDX
                            renderer, the star rating, the sound and the tooltip

emails/                     React Email: contact, bug report, wall submission

lib/
  api/                      Hono app, routes, middleware (rate limit, api key, admin)
  ai/                       the chat: prompt, guard, limits, usage
  auth/require-admin.ts     the email allowlist — AuthKit says who, this says whether
  db/client.ts              one Postgres client and pool for everything
  i18n/                     locales and routing, the page helpers, tests of the two languages
  log/ wall/ wristkit/      schema, validation, queries, mutations
  velite.ts                 content query helpers, and `inLocale`
  site-config.ts             name, email, socials, single source of identity
  sound-effects.ts           the three sounds: prompt, moment, volume
  utils.ts                   entrepta's cn(); motion.ts, icon.tsx, overlay.ts and nav.ts are entrepta's too
  format.ts                  formatDate(), slugify() for headings, isUuid(), reading time

docs/
  abimaela.md               the cat
  sound-rights.md           what the ElevenLabs terms say about the sounds
  sql/                      the migrations, in order
  *-plan.md                 decisions of the old site, kept as history
```

---

## Pages

Each page is a folder in `components/site/` with a component, its CSS beside it, and its words in
`messages/`. The route file in `app/[locale]/(site)/` does three things: `pageLocale(params)`,
metadata, and the data the page needs.

| Address           | What it is                                                                                                                             |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `/`               | Home: a door to each page                                                                                                              |
| `/person`         | Anna as a person: photos, a playlist, today's activity rings, the weather in Pernambuco, stickers, a shelf of the log, things she uses |
| `/professional`   | Anna as a professional: the career, the stack, the apps, the contributions                                                             |
| `/notes`          | The posts, and `/notes/[slug]`                                                                                                         |
| `/projects`       | The projects as folders in a browser window, and `/projects/[slug]`                                                                    |
| `/wall-of-love`   | Letters from people she worked with, as messages in a channel, with reactions                                                          |
| `/contact`        | A postcard that sends an email, and the ways to reach her                                                                              |
| `/log`            | Everything she finishes: films, series, books, albums, podcasts, games                                                                 |
| `/back`           | The terminal                                                                                                                           |
| `/ai`             | The chat                                                                                                                               |
| `/invite/[token]` | The form a wall of love invite opens: one letter per link, thirty days                                                                 |
| `/admin`          | The log and the wall, behind AuthKit and the allowlist                                                                                 |

Things that are true of all of them, each one learned:

- **Every layout and page under `[locale]` calls `pageLocale(params)` first.** next-intl fixes a
  request's language on the first translation it is asked for; a layout that skipped the call made
  the home render in English under a Portuguese frame, now and then.
- **A sentence a visitor reads is in `messages/en.json` and `messages/pt.json`**, never in a
  component. Tests fail when the two files do not have the same keys, when a sentence of four
  words or more is identical in both, or when either has an em dash.
- **A link to another page of the site is a `ScreenLink`**, by the page's id, so it stays in the
  language of the page. From code it is `useNavigate()`.
- **A sentence in Anna's voice follows `.agents/write/SKILL.md`**: fix what is wrong, keep Anna.
  Direct, casual, no corporate words, no em dashes.

### The log

One feed for everything she finishes. A card opens a dialog with the whole entry. The title and
the note are English in the database, with `title_pt` and `note_pt` beside them, both optional;
`inLocale` (`lib/log/locale.ts`) swaps them in on `/pt`. Posters go through
`/api/v1/poster/<base64url>`, a local path, so `next/image` optimises them with no poster host in
`remotePatterns`, and the route only fetches a URL already stored in `log_entries.poster_url`.

There is no `/log/[slug]` and there should not be: an entry is a title, a creator, a year and two
sentences, and a page each would be a hundred thin pages.

### The wall of love

An invite is a link good for thirty days and one letter; only its hash is stored. A letter waits
for approval in the admin, then shows on the wall, oldest first like a channel. Reactions are a
count per emoji on the letter's row, with nobody's identity kept.

### The chat

`POST /api/v1/ai/chat`. A question is screened before it reaches the model (`lib/ai/guard.ts`),
the prompt fences what the visitor wrote, the answer is not streamed so it can be screened too,
and the limits (per visitor, per day, a budget) live in Postgres. Without the OpenRouter key the
chat answers from a script. The cap that holds even if the code is wrong is the credit limit on
the key itself.

### The admin

Guarded by WorkOS AuthKit **and** an `ADMIN_EMAILS` allowlist checked at the route level, not just
in `proxy.ts`. Anyone else gets a 404, never a 403. It has its own root layout, outside the
language segment, in English: a tool with one reader. Lists are entrepta's `Table`; create, edit
and delete go through Hono at `/api/v1/admin/log` and `/api/v1/admin/wall`.

---

## Content frontmatter

Schemas live in `velite.config.ts`.

**Blog:**

```yaml
---
title: "Post title"
description: "Short description for SEO and cards"
date: "2026-06-09"
tags: ["next.js", "typescript"]
published: true
---
```

**Projects:**

```yaml
---
title: "Project name"
description: "Short description"
date: "2026-01-01"
tags: ["next.js", "resend"]
github: "https://github.com/imnotannamaria/name"
live: "https://name.vercel.app"
cover: "/projects/name.png" # optional, file lives in public/projects/
featured: true
published: true
---
```

Only the most recent `featured: true` project shows on the home page.

---

A translation is the same file name under `pt/` (`content/blog/pt/<slug>.mdx`), with the same
date. `inLocale` in `lib/velite.ts` takes only the title, the description and the body from it.
A test fails when a post or a project has no `pt/` twin.

---

## Environment variables

Secrets are managed with [Infisical](https://infisical.com), not a committed `.env.local`.
`npm run dev` already wraps itself in `infisical run --`, so there is nothing to remember —
but it needs `infisical login` once, and the project id lives in `.infisical.json`, which is
committed since it holds no secret. `npm run dev:local` is the same thing without Infisical,
for a `.env.local` or for when the CLI can't reach the API; `.env.example` lists the variables
below.

```bash
# Resend, required for the contact form
RESEND_API_KEY=re_xxxxxxxxxxxx

# Base URL, used for sitemap and OG images
NEXT_PUBLIC_BASE_URL=https://annamaria.app

# Spotify Now Playing widget, optional, Client Credentials flow
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=
SPOTIFY_PLAYLIST_ID=

# Postgres, shared by the wristkit card and /log, optional
# On Supabase use the transaction pooler string (port 6543), not the direct one
DATABASE_URL=

# Old name for DATABASE_URL, still read as a fallback
WRISTKIT_DATABASE_URL=

# wristkit ingest endpoint, optional
WRISTKIT_API_KEY=

# WorkOS AuthKit — guards /admin, optional (without it /admin is unreachable)
WORKOS_API_KEY=sk_test_xxxxxxxxxxxx
WORKOS_CLIENT_ID=client_xxxxxxxxxxxx
WORKOS_COOKIE_PASSWORD=              # 32+ chars: openssl rand -base64 32
NEXT_PUBLIC_WORKOS_REDIRECT_URI=https://annamaria.app/api/auth/callback

# Comma-separated emails allowed into /admin. AuthKit signs people in;
# this is what decides who is actually let through.
ADMIN_EMAILS=

# GitHub GraphQL, for the contributions grid on /professional, optional.
# Classic PAT, `read:user` scope — see lib/github/contributions.ts.
GITHUB_TOKEN=ghp_xxxxxxxxxxxx

# Vercel Blob, for the photos on the wall of love, optional
BLOB_READ_WRITE_TOKEN=

# OpenRouter, for the chat at /ai, optional. Without both the chat answers from its script.
# Put a credit limit on the key itself: it is the cap that holds even if the code is wrong.
OPENROUTER_API_KEY=
OPENROUTER_MODEL=anthropic/claude-haiku-5.5

# ElevenLabs, only for `npm run generate:sounds`, never at runtime
ELEVENLABS_API_KEY=
```

Everything except Resend and the base URL is optional. Without a database the activity card shows an error state, and the log, the wall and the shelf say the database did not answer; without WorkOS `/admin` is unreachable; without `GITHUB_TOKEN` the contributions card shows an empty state. The rest of the site still builds and runs either way.

### The database has no safety net: treat it that way

The Postgres on Supabase is the free plan. Supabase's docs describe automatic daily backups only
for Pro, Team and Enterprise (Pro keeps 7 days, point-in-time recovery is a paid add-on), and tell
free projects to export their data themselves. So **there is no backup to restore from**, and the
log, the wall of love letters and the memory board cannot be rebuilt from git. A script with SQL in
it has already deleted data here once. These rules exist so it does not happen twice:

- **Never run SQL that destroys or rewrites data against the real database.** That is `DROP`,
  `TRUNCATE`, `DELETE` or `UPDATE` without a `WHERE` that names the rows, `ALTER ... DROP`, and
  anything that resets or pushes a schema (`drizzle-kit push`, a "reset" or "clean" script). Not
  for a fix, not for a test, not "just this once". If Anna asks for one, in that message and
  naming the table, first make the backup below, show her the statement and the number of rows it
  touches, and wait for a yes.
- **The real database is whatever `DATABASE_URL` points at in Infisical or Vercel.** A command run
  with `infisical run --` is a command against production. Before running any script that reads
  the environment, read it, and say in one line what it writes. A script nobody has read does not
  run against `infisical run`. Tests and anything destructive run only against the throwaway
  database (`npm run test:all`, localhost:5433); the integration suites already refuse another
  host, and a new destructive script copies that check before it does anything.
- **Files in `docs/sql/` are run by Anna, by hand, in the SQL editor.** Do not run them, and do
  not write one that deletes without a `DESTRUCTIVE:` comment at the top that says what is lost
  (see `008-drop-roadmap.sql`). A new script that touches the database is idempotent and never
  deletes, like `scripts/seed-log.ts`; deleting is the admin's job, one row at a time, through the
  API.
- **Back up before any write that is not an insert.** From the project folder:
  `infisical run -- sh -c 'pg_dump "$DATABASE_URL" -Fc -f ~/backups/annamaria-$(date +%F-%H%M).dump'`,
  then `pg_restore --list` on the file to check it opens, and its size is not zero. The dump goes
  outside the repository: it holds the wall's letters and the people's names. Never print the URL.
- **Say what was not backed up.** The photos on the wall are in Vercel Blob, not in the dump.

**Never print a secret, and never paste one into a chat.** Check that a variable is there, as a
yes or a no.

---

## Scripts

```json
{
  "dev": "infisical run -- run-p dev:velite dev:next",
  "dev:local": "run-p dev:velite dev:next",
  "dev:clean": "rm -rf .next && npm run dev",
  "build": "velite build --strict && next build",
  "postbuild": "next-sitemap",
  "lint": "eslint . && prettier --check .",
  "format": "prettier --write .",
  "email:dev": "email dev --dir emails",
  "seed:log": "tsx scripts/seed-log.ts",
  "generate:sounds": "tsx scripts/generate-elevenlabs-sounds.ts"
}
```

Only `dev` carries Infisical. **`build` deliberately does not**, and must not: Vercel supplies
the environment from its own dashboard at build time, and an `infisical run` there would fail
on a machine with no CLI and no login. Same for the seeds and the test scripts — `test:all`
brings up its own throwaway Postgres and exports what it needs.

For a one-off that wants the real secrets (`npm run seed:log` against production, say), put
Infisical on the outside: `infisical run -- npm run seed:log`.

**When `npm run dev` pins the CPU, it is the Turbopack cache — run `npm run dev:clean`.**
Measured: a dev server sitting with no browser attached and nothing to do, burning ~850% CPU
(eight cores) indefinitely, with RSS climbing past 3.7 GB, and one 648-byte chunk-list file in
`.next/dev/static` being rewritten with byte-identical content several times a second. Deleting
`.next` and starting again: idle CPU flat at zero, RSS steady, and still flat after compiling
four routes.

The tell is the size. `.next/dev/cache` is Turbopack's persistent cache, and at 945 MB it had
gone bad; a healthy one for this project is tens of megabytes. Check it with `du -sh .next`
before assuming the problem is anything in the repo — velite, Infisical and the browser were all
idle the whole time, and it reproduces with a bare `npx next dev` and nothing connected.

---

## Conventions

- Brand accents always derive from `--fg-brand` via `color-mix()`, never a hardcoded hex, so every theme stays reactive.
- Mono is the default UI font. Reach for Inter only in long prose blocks.
- entrepta components in `app/components/entrepta/` are entrepta's. Change them upstream and bring them back with `add --overwrite`; don't wrap or override them from outside. See Design system above.
- No native `title` for a tooltip. Wrap the control in `Tip` (`components/ui/tip.tsx`), which is entrepta's `Tooltip` assembled once; the provider is in `app/root-shell.tsx`. An icon-only control still needs its own `aria-label`. The one tooltip that is not the component is the contributions calendar's: a single box following a delegated pointer over 371 cells, wearing the same overlay surface.
- **Every form is validated by a zod schema, and by nothing else.** The form is `noValidate` and no field carries `required`, `pattern` or `minLength`: the browser's own bubble answers first when it is left on, in its own language and style, before the schema is asked anything. `lib/forms.test.ts` fails on a form that breaks this.
- **Every button clicks.** The click sound is one listener on the document (`components/ui/sound-feedback.ts`) that hears buttons and anything with a control's role. A link that behaves like a button joins with `data-sound="click"`; a part of the page that should stay quiet says `data-sound="off"`. The palette is three sounds (click, success, error) and a fourth is a decision, not a commit. See [docs/sound-rights.md](docs/sound-rights.md) before adding a file.
- **The cat is told, not asked.** A page says something happened with `pet.notify("<event>")`; what she does about it is in `components/site/abimaela/events.ts`, and a test ties that table to `docs/abimaela.md`.
- **Never drive a browser to check the UI**, headless included. `curl`, `tsc`, lint and the tests are the tools; what was not seen on a screen is said plainly in the hand-off, as a list of what to look at.
- **A new screen starts as a discovery**: clickable options in a throwaway, dev-only route. Anna picks, it gets built, the discovery is deleted.
- Chrome mobile won't resize below about 550px in DevTools. For real narrow viewports (375px), use the device toolbar, not window resize.
- New API routes go in the Hono app under `lib/api/routes/`, mounted at `/api/v1`. The older handlers (`/api/contact`, `/api/og`, `/api/now-playing`) stay where they are — they work, and moving them buys nothing.
- Anything under `/admin` calls `requireAdmin()` (pages) or `requireAdminApi` (routes). The `proxy.ts` matcher is not the gate; a matcher can be edited wrong.
- **Before committing, run the tests.** `npm run test:all` walks every layer — unit, integration, then e2e — and does the database and build setup each one needs (`-- --no-e2e` to skip the browser layer when the change doesn't touch it). At minimum run `npm run test` (the unit project) alongside `npm run lint` and `npx tsc --noEmit`. A green commit is the baseline; don't commit a red one without saying so.
- **Pages that read Postgres are `force-dynamic`, not ISR.** That covers `/log`, `/person`, `/wall-of-love`, an invite and everything under `/admin`. The log and the wristkit rings are supposed to read as live — an activity ring frozen at this morning's numbers, or an entry I published ten minutes ago still missing from the feed, is a worse experience than the handful of milliseconds two indexed queries cost against a pooled connection. Caching them was buying convenience, not speed, and it bought it at the price of a `revalidatePath` call I'd have to remember every time a new page started reading the same table. Content that comes from MDX stays static — this is about the database, not about the site.
- Because of the above, mutations do **not** call `revalidatePath`. If you ever put log or wristkit data on a cached page, that decision changes and the trade-off above is the one to re-argue.

### Writing new UI: five things that broke silently once

Every one of these shipped, passed `tsc`, `eslint` and the whole suite, and was found by
looking at the screen. They are the questions to ask _while_ writing, not after.

- **`cn()` is `twMerge`, and twMerge only knows Tailwind's vocabulary.** A class from a custom
  `@theme` namespace gets filed under whatever group its shape resembles — `text-mono-sm` was
  read as a text _colour_ — and then a real colour class in the same call silently deletes it,
  or is deleted by it. Registering the namespace in `lib/utils.ts` is what makes the merge
  correct; `lib/utils.test.ts` is what keeps it that way. That file is entrepta's now, so **a
  custom utility gets registered upstream, in the same change that adds it.**
- **A row with two children and `justify-between` has no overflow contract until you write
  one.** "It fits" is not a contract: the card heads fit at 11px and broke the day the scale
  moved them to 12px, because `uppercase` plus `tracking-[0.08em]` widens every character.
  Decide out loud what happens when the two stop fitting — the row wraps and the halves don't
  (`CardHeader`), or one half truncates. And remember the Card sets `overflow: hidden`, so
  a `whitespace-nowrap` child that overflows is _clipped with no ellipsis_, which looks like
  missing data rather than a layout bug.
- **Text on a `--fg-brand` fill uses `--fg-on-brand`.** Never a fixed near-white or near-black:
  a hardcoded `zinc-50` fails WCAG AA on 7 of the 12 theme × mode combinations, including the
  default theme in dark mode at 3.72:1. The values live in each entrepta theme, and entrepta's
  contrast test measures all twelve. Same for a border on that fill — `color-mix()` from the
  token, not white at 30%. And brand-colored text below 24px uses `--fg-brand-text`, not
  `--fg-brand`.
- **Don't override a component from its only caller.** The status bar hardcoded
  `fixed right-0 bottom-0 left-0 z-40` and `app/layout.tsx` undid all five with inline styles.
  Change the component — upstream, in entrepta, which is how `StatusBar` got
  `position="static"`. If a second consumer ever wants the other behaviour, that is a variant,
  not an override.
- **A glyph is not a type role.** A decorative mark matched optically to the text beside it (a
  `♥`, a star) keeps a numeric inline size, 18px and under, and is `aria-hidden` with a screen
  reader's words beside it. The old site's `◆` reached eleven hand-written copies and the tenth
  had lost its `aria-hidden`, so a screen reader announced "black diamond suit" before a file
  name. The new UI does not draw it at all.

And two mechanical ones: **Tailwind v4 scans Markdown**, so a class written as an example in a
doc compiles — a wildcard inside the brackets emits invalid CSS and warns on every build. And
**satori does not resolve custom properties**, so `app/api/og` keeps numeric `fontSize`; a
`var(--text-*)` there renders at size zero.

---

## The pieces, and motion

Every page is built from the same small pieces. Reaching for raw markup instead is how the old
home ended up with eight cards that each invented their own header.

### The pieces

| Piece                                                         | What it is                                                                            |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `Tile` / `tileClass()` / `TILE_SURFACE`                       | The card of the new pages: entrepta's Card, dashed and unfilled, an icon in its label |
| `PageHeader`, `PageLabel`, `Lede`                             | The top of a page: the label with its icon, and the serif line under it               |
| `Hint`                                                        | A dashed pill that says how something works                                           |
| `BrowserWindow`, `Folder`                                     | A project: a window with an address, a folder that opens on hover                     |
| `Dock`                                                        | A row of icons that grow toward the pointer: the apps, the ways to reach her          |
| `Plate`, `Tape`, `STICKER`, polaroid                          | A brand mark's backing, a strip of tape, a sticker (die-cut or on white), a photo     |
| `CatTrack`                                                    | A row of signs with the cat walking between them: the invite's steps                  |
| `ScreenLoading` / `NotFound` / `Error` / `Removed` / `Notice` | The screens nobody plans to see                                                       |
| `st-dialog` (`components/site/dialog.css`)                    | A dialog as one of the site's cards, over entrepta's `Dialog`                         |
| `Reveal`, `RollingNumber`                                     | entrepta's entrance, and its odometer                                                 |
| `Tip`                                                         | The tooltip                                                                           |

A class the site writes starts with `st-`. A piece's CSS sits beside it and is imported by it.

**The second copy is a warning, the third is a bug.** The dialog's surface lived in the bug
report's stylesheet until the log needed it too; it moved to `dialog.css` in the change that
added the second user, which is when it is cheap.

The wristkit card (`components/wristkit/today-activity-card/`) is wristkit v2's markup and stylesheet on the site's surface. Every change to wristkit's stylesheet is marked `SITE:` there, so the next version can be pasted over and the marks put back.

### Motion rules, each one paid for

The cat is the exception to "through Motion": her sheets are CSS `steps()`, so the global
`prefers-reduced-motion` reset stops them with no code of their own.

- **Entrances use `whileInView` with `once`, never `animate`** — including above the fold, where the observer is satisfied on the first frame anyway. One trigger everywhere means there is no "is this above the fold" judgement left to get wrong, and getting it wrong is silent: the animation runs perfectly, to an empty room.
- **Never put `whileInView` on an element that starts at zero size.** `scaleX: 0` is no width, no width is no area, and an observer asked for a fraction of no area never fires. Put the trigger on an ancestor with an honest box and reach the children through variants.
- **Drive SVG from an HTML ancestor.** An IntersectionObserver aimed at an SVG child is unreliable — in practice one ring of three fired and the other two snapped.
- **One variant label per element.** If something already answers to a state axis (`open`/`closed`), its entrance needs its own wrapper. A second axis has nowhere to live.
- **A stagger delay belongs to the entrance and nothing else.** Left on the transition, every later interaction re-applies it: the in-flight spring is interrupted and its replacement sits out the delay before moving, which looks exactly like a freeze.
- **Motion can't interpolate a colour hiding inside a custom property.** `box-shadow: … var(--shadow-brand)` stays in CSS.
- **Splitting Motion and CSS across two properties of one element is sometimes the point** — the rings draw through Motion and thicken through CSS, because driving both from Motion means every hover restarts the draw.
- **Motion walks straight past the global `prefers-reduced-motion` reset.** That block only zeroes CSS. Anything animated through JS asks `useReducedMotion()` itself.
- **Hover that moves an element must not move it out from under the cursor.** Keep the hit area still and move the skin, or you get a flicker loop: lift, un-hover, drop, hover, forever.
- **Something that lifts inside a clipping container needs clearance**, not spacing. Clip plus lift equals a cut-off border.
- **Animated text keeps all its text in the DOM.** Fade the pieces in; never grow `text.slice(0, n)`, which ships an empty heading to a crawler and to anyone whose JS hasn't run. Pieces are `aria-hidden` under one `aria-label`, and anything that wraps splits by word — inline-block characters can't break a line where a word ends.
- **Don't rebuild a gradient string every frame.** Translate a fixed one; a card-sized repaint at 60fps starves whatever else is animating.
- **Equal animations are not equal perception.** A sweep driven by a value covers 80% of a circle for one metric and 10% for another. If the small case has to read, give it an arrival of its own rather than assuming the shared animation is enough.

---

## Code review

When asked to review a branch or PR, review the full diff against `main`.

The checks below are the ones this codebase has actually been bitten by. Read them as prompts to look, not as a list to tick — a diff that touches none of these still deserves a read, and a rule that clearly doesn't apply to the diff in front of you isn't a finding.

- **Security** — auth on every admin surface (layout AND route, never just the proxy matcher), input validation on the server, URL fields restricted to `https://` before they become an `href`, no secrets or stack traces in responses, middleware ordered so unauthenticated requests never reach a body parse.
- **Backend (Hono)** — new routes live under `lib/api/routes/` behind the right middleware, and errors return JSON through `onError` rather than a leaked stack. Where a route or page sits on the caching decisions in Conventions, check it agrees with them; if it has a reason not to, the reason belongs in the diff.
- **Loading and error states** — a page that hits the database needs a `loading.tsx`; where the data IS the page it needs an `error.tsx`, because an empty state when the DB is down is a lie. Forms need a submitting state and need to tell a network failure apart from a rejection.
- **Reuse before invention** — this is the one worth reading the diff twice for. A new card that hand-rolls a header, a hover, or a surface is re-implementing something entrepta already ships; see The pieces, and motion. The tell is inline styles that add up to the Card, or a `useState` doing what `:hover` does.
- **Standardization** — reuse asks "does this already exist?". This asks the harder question: **does this page look like it belongs to the same site as the home page?** Two failures, and the second is the one that gets missed.

  _Divergence_ — a page that solves a solved problem its own way. Every page is the new UI: a `PageHeader`, `Tile` for a card, `Hint` for how something works, the shared pieces for anything that looks like a thing, mono as the default and Inter only in long text, and no `◆` or `//` anywhere. A section that invents its own header rhythm, its own footer rule, or its own surface is a page drifting, even when every line of it is fine on its own.

  _Duplication_ — the same component living in more than one place. `about-outline` / `contact-outline` / `piano-outline` were three files whose diff was a comment, a function name, a string and a footer; they only got folded together when a change had to be applied to all three at once. The rule now: **the second copy is a warning, the third is a bug.** When a diff adds copy number two, say so in the review even if extracting is out of scope — that note is what makes the extraction obvious later instead of expensive.

  Two questions that catch most of it: if this pattern had to change, how many files would you edit? And could a reader tell which page a screenshot came from, for the right reasons rather than because one of them is styled differently?

- **Two languages** — a sentence added to a component instead of to both message files; a page or layout under `[locale]` that does not call `pageLocale`; a link written as an `href` instead of a `ScreenLink`, which leaves `/pt`; a post or a project with no `pt/` twin.
- **Forms** — zod is the only validation: `noValidate`, no native constraint on a field, a wrong field marked and focused, the words for it in the page's language.
- **Motion** — every rule in The pieces, and motion came out of a bug that shipped. The expensive ones to miss: an entrance on `animate` instead of `whileInView`, a trigger on an element with no area, and anything animated through JS that never asks `useReducedMotion`.
- **Accessibility** — real semantics over roles on divs, `aria-pressed`/`aria-expanded` on toggles, screen-reader text for glyph-only info (stars, ♥), hover-only affordances mirrored on `focus-visible`, no two links sharing a name and pointing elsewhere, and contrast wherever text sits _on top of_ `--fg-brand` — that combination changes per theme and orange (marmalade) is where white text fails first.
- **Theme reactivity** — grep the diff for hardcoded brand hexes; every accent derives from `--fg-brand`. Fixed colours are only acceptable as overlays on images, where no token can guarantee legibility.
- **SEO** — metadata on new pages, and the content itself in the server HTML. Two ways it silently isn't: `useSearchParams` on a static route makes prerender emit the Suspense fallback (`useSyncExternalStore` reads the URL without that), and any animation that gates mount on a timer or grows a sliced string ships an empty element.
- **Performance** — queries whose result is derivable from data already fetched in the same render (a `GROUP BY` beside the query returning the same rows is the usual shape); per-frame work that repaints rather than composites; plain `<img>` needs `loading="lazy"` and a fixed-aspect container so there is no CLS.
- **Responsive** — reason about 375px minus the 56px sidebar; wide tables scroll rather than reflow; grid tracks use `min(Npx, 100%)`. Code-level checks only: hand the visual pass to Anna, never drive a browser.
- **Bugs** — timezone traps around `new Date("YYYY-MM-DD")`; anything date-dependent computed on both sides of the server/client boundary, which is a hydration mismatch waiting for a render that straddles midnight; pages that would fail `next build` with the database unreachable.
- **Class merging** — any class the diff invents outside Tailwind's own vocabulary: is its namespace registered in `TYPE_SCALE` / `extendTailwindMerge` in `lib/utils.ts`? An unregistered one is misfiled by twMerge and then deleted, or deletes a colour, and nothing fails. Read `cn()` calls as the merged string, not as the arguments: `cn(base, className)` with a caller-supplied class is where a component's own styling gets silently dropped, in either direction.
- **Overflow contracts** — for every row the diff adds or touches with two children and `justify-between`: what happens when they stop fitting? If the answer is "they fit", that is not an answer. Especially inside a Card, which clips.
- **Overriding a component from its caller** — inline styles or classes in a consumer that undo what the component sets. The fix is almost always in the component, since entrepta is owned code and most of them have one consumer.
- **Type scale** — sizes come from the ten `@theme` steps; no `text-[Npx]`, no Tailwind default step, no numeric inline `fontSize` above glyph size. `lib/type-scale.test.ts` enforces all three, so a diff that needs an exception has to argue for it in the diff.

**What the checks cannot see.** If a diff changes rendered size, spacing or wrapping and nothing
else, then `lint`, `tsc` and the whole suite passing says almost nothing — they do not measure
text. Say so in the review, and hand back a concrete list: which page, which element, which
breakpoint, and what changed in pixels. "Do a visual pass" is not that list. The typography
branch is the case study: three of the first three places Anna looked were broken, and every
check was green the whole time.

Also run `npm run lint` and `npx tsc --noEmit` and report the result.

Deliver the findings as a Markdown doc at the repo root (e.g. `CODE-REVIEW-<branch>.md`), uncommitted. Open with a clear production-readiness verdict, cite findings as `file:line` links, close with a prioritized action table (fix before merge / follow-up / future), and note explicitly which checks are left for visual pass.
