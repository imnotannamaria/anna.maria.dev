/**
 * A date in the career: a month, and the day when it matters. Most periods are told by the month;
 * a change of jobs within one month needs the days, or the two jobs overlap.
 */
export type Month = readonly [year: number, month: number, day?: number]
export type Today = readonly [year: number, month: number, day: number]

/** The ids, which are also the keys of each entry's words in the messages (`career.<id>`). */
export type EntryId = "hotglue" | "cesar" | "avanade" | "fiap" | "descomplica"

export type Entry = {
  id: EntryId
  type: "work" | "study"
  org: string
  /** the company's own site, always https; a degree has none */
  site?: string
  role: string
  from: Month

  until: Month | null
  current?: boolean
  text: string
  tags: string[]
  stats: { value: string; what: string }[]
}

export const CAREER: Entry[] = [
  {
    id: "hotglue",
    type: "work",
    site: "https://hotglue.com",
    org: "hotglue",
    role: "full-stack engineer",
    // her first day is Monday the 30th; until then the site shows it as coming
    from: [2026, 11, 30],
    until: null,
    current: true,
    text: "Hotglue is an integrations platform for SaaS companies: they embed it in their product and their users connect the tools they already use. I joined at the end of November. So far I've worked on making the widget load faster, built downloading individual job files end to end (API, docs and UI), and done some work on API keys and logs.",
    tags: ["react", "next.js", "typescript", "python", "aws"],
    stats: [],
  },
  {
    id: "cesar",
    type: "work",
    site: "https://www.cesar.org.br",
    org: "cesar",
    role: "full-stack engineer",
    from: [2024, 7],
    // her last day was the 25th
    until: [2026, 11, 25],
    text: "CESAR is one of Brazil's top innovation centers, and it's where I spent most of my time on ESG Carbon, a platform ranked top 5 in ESGTech in Brazil that serves 140+ companies. I helped architect and ship it from zero with React, Next.js, TypeScript, Python and Django, turning a maze of GHG Protocol rules into a self-serve tool that cut manual reporting from 3 hours down to 5 minutes. Lately I was on a personal-finance fintech app, working end to end across a React Native app and a FastAPI backend on the Open Finance consent flow.",
    tags: ["react", "next.js", "django", "react native", "fastapi"],
    stats: [
      { value: "140+", what: "companies on ESG Carbon" },
      { value: "3h → 5min", what: "manual reporting" },
      { value: "top 5", what: "ESGTech in Brazil" },
    ],
  },
  {
    id: "avanade",
    type: "work",
    site: "https://www.avanade.com/en-us",
    org: "avanade",
    role: "full-stack engineer",
    from: [2021, 3],
    until: [2024, 6],
    text: "Avanade is a Microsoft and Accenture joint venture, and over three years there I went from intern to mid level building chatbot and AI products for large enterprise clients. I co-led the delivery of a production WhatsApp chatbot that drove 97k+ re-engagements in three months, cut response time by 44%, and lifted NPS by 5 points. I also built secure RAG assistants with LangChain, Azure OpenAI and embeddings.",
    tags: ["langchain", "azure openai", "rag", ".net"],
    stats: [
      { value: "97k+", what: "re-engagements in three months" },
      { value: "−44%", what: "response time" },
      { value: "+5", what: "NPS points" },
    ],
  },
  {
    id: "fiap",
    type: "study",
    org: "fiap",
    role: "postgrad in ai engineering",
    from: [2026, 1],
    until: [2027, 3],
    current: true,
    text: "A postgrad certificate in AI Engineering that covers pretty much the whole modern AI stack, from machine learning fundamentals and computer vision to LLMs, generative AI, prompt engineering, fine-tuning, RAG and LangChain. I should wrap it up around march 2027.",
    tags: [],
    stats: [],
  },
  {
    id: "descomplica",
    type: "study",
    org: "descomplica",
    role: "bs in information systems",
    from: [2021, 1],
    until: [2025, 12],
    text: "My bachelor's in Information Systems, finished in december 2025. It covered a bit of everything, from data structures, databases and cloud computing to software design, AI algorithms and data science, which gave me the base to work across the whole product lifecycle.",
    tags: [],
    stats: [],
  },
]

export const MONTHS = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
] as const

const daysIn = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate()

/** Whether a period has begun by today: a job announced for a date to come has not. */
export function hasStarted(entry: Entry, today: Today): boolean {
  const [year, month, day = 1] = entry.from
  return (
    year < today[0] ||
    (year === today[0] && (month < today[1] || (month === today[1] && day <= today[2])))
  )
}

/** The job happening today: marked current, and already begun. */
export function isCurrent(entry: Entry, today: Today): boolean {
  return Boolean(entry.current) && hasStarted(entry, today)
}

/**
 * The years an axis covers and where each period sits on it, by the day where a date has one.
 * The axis always runs at least to the end of next year (`ahead` years past this one), so an
 * ongoing period has room ahead of now for its tail and its name: a short bar grows forward, into the future, never backwards
 * past its own start.
 */
export function axis(entries: Entry[], today: Today, ahead = 1) {
  const start = Math.min(...entries.map((entry) => entry.from[0]))
  const end = Math.max(today[0] + ahead, ...entries.map((entry) => entry.until?.[0] ?? today[0]))
  const years = Array.from({ length: end - start + 1 }, (_, i) => start + i)
  const months = years.length * 12
  /** In months from the axis's start; the end of a period includes its last day or month. */
  const at = ([year, month, day]: Month, edge: "start" | "end") => {
    const base = (year - start) * 12 + (month - 1)
    if (day === undefined) return edge === "start" ? base : base + 1
    return base + (edge === "start" ? day - 1 : day) / daysIn(year, month)
  }
  const now = at(today, "start")

  return {
    start,
    years,
    months,
    now,

    /**
     * `left` and `width` are the part that happened, in percent of the axis; `reach` runs an
     * ongoing period on to the end of the axis, its future; `upcoming` is a period that has not
     * begun yet, all future.
     */
    range(entry: Entry): { left: number; width: number; reach: number; upcoming: boolean } {
      const starts = at(entry.from, "start")
      const ends = entry.until ? at(entry.until, "end") : now
      const left = (starts / months) * 100
      const width = (Math.max(0, ends - starts) / months) * 100
      return {
        left,
        width,
        reach: entry.until ? width : 100 - left,
        upcoming: starts > now,
      }
    },
  }
}

export function period(entry: Entry, open = "now"): string {
  return `${entry.from[0]} – ${entry.until ? entry.until[0] : open}`
}
