import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("@/lib/notes/views", () => ({ countView: vi.fn() }))
vi.mock("@/lib/db/client", () => ({ dbUrl: vi.fn() }))
vi.mock("@/lib/velite", () => ({ getPublishedPosts: () => [{ slug: "a-real-note" }] }))

import { dbUrl } from "@/lib/db/client"
import { countView } from "@/lib/notes/views"
import { notes } from "./notes"

const view = (slug: string, ip = "10.0.0.1") =>
  notes.request(`/${slug}/view`, { method: "POST", headers: { "x-forwarded-for": ip } })

beforeEach(() => {
  vi.mocked(countView).mockReset()
  vi.mocked(dbUrl).mockReturnValue("test")
})

describe("POST /notes/:slug/view", () => {
  it("counts a published note and answers with the visitor's number", async () => {
    vi.mocked(countView).mockResolvedValue(212)
    const res = await view("a-real-note")
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ n: 212 })
    expect(countView).toHaveBeenCalledWith("a-real-note")
  })

  it("never counts a slug that is not a published note", async () => {
    const res = await view("made-up", "10.0.0.2")
    expect(res.status).toBe(404)
    expect(countView).not.toHaveBeenCalled()
  })

  it("says unavailable, not zero, without a database", async () => {
    vi.mocked(dbUrl).mockReturnValue(null)
    const res = await view("a-real-note", "10.0.0.3")
    expect(res.status).toBe(503)
    expect(countView).not.toHaveBeenCalled()
  })
})
