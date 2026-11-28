import { describe, expect, it } from "vitest"
import { axis, hasStarted, isCurrent, period, type Entry } from "./career"

const entry = (from: Entry["from"], until: Entry["until"]): Entry => ({
  id: "cesar",
  org: "org",
  role: "role",
  type: "work",
  from,
  until,
  text: "",
  tags: [],
  stats: [],
})

describe("axis", () => {
  const entries = [entry([2021, 3], [2024, 6]), entry([2024, 7], null)]
  const ruler = axis(entries, [2026, 10, 10])

  it("runs from the first year to the end of next year, in whole years", () => {
    expect(ruler.start).toBe(2021)
    expect(ruler.years).toEqual([2021, 2022, 2023, 2024, 2025, 2026, 2027])
    expect(ruler.months).toBe(84)
  })

  it("places a finished period by its months, end month included", () => {
    const { left, width, reach } = ruler.range(entries[0])
    expect(left).toBeCloseTo((2 / 84) * 100)
    expect(width).toBeCloseTo((40 / 84) * 100)
    expect(reach).toBeCloseTo(width)
  })

  it("draws an ongoing period up to today, and its future on to the end of the axis", () => {
    const { left, width, reach, upcoming } = ruler.range(entries[1])
    expect(left + width).toBeCloseTo((ruler.now / 84) * 100)
    expect(left + width).toBeLessThan(100)
    expect(left + reach).toBeCloseTo(100)
    expect(upcoming).toBe(false)
  })

  it("places dates by the day, so a change of jobs within a month does not overlap", () => {
    const ruler = axis(
      [entry([2024, 7], [2026, 11, 25]), entry([2026, 11, 30], null)],
      [2026, 11, 28],
    )
    const before = ruler.range(entry([2024, 7], [2026, 11, 25]))
    const after = ruler.range(entry([2026, 11, 30], null))
    expect(before.left + before.width).toBeLessThan(after.left)
    expect(after.upcoming).toBe(true)
    expect(after.width).toBe(0)
  })
})

describe("hasStarted and isCurrent", () => {
  const next = { ...entry([2026, 11, 30], null), current: true }
  it("is not current before its first day, and is from it on", () => {
    expect(hasStarted(next, [2026, 11, 28])).toBe(false)
    expect(isCurrent(next, [2026, 11, 28])).toBe(false)
    expect(isCurrent(next, [2026, 11, 30])).toBe(true)
    expect(isCurrent(next, [2027, 1, 2])).toBe(true)
  })
})

describe("period", () => {
  it("names the open end", () => {
    expect(period(entry([2024, 7], null))).toBe("2024 – now")
    expect(period(entry([2024, 7], null), "present")).toBe("2024 – present")
    expect(period(entry([2021, 3], [2024, 6]))).toBe("2021 – 2024")
  })
})
