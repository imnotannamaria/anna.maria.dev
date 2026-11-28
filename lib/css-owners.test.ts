import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative } from "node:path"
import { describe, expect, it } from "vitest"

/**
 * A class the site writes (`st-…`) belongs to one stylesheet. Every piece's CSS is imported by
 * its component, and on a page that shows two pieces both stylesheets apply: when two of them
 * define the same bare class, each one restyles the other. That shipped once: the everyday
 * things' carousel named its parts `st-roll` and `st-roll-photo`, the camera rolls' names on the
 * same page, and the piles of photos stood up while the carousel's photo covered its words.
 *
 * Only a rule that is the class alone counts as defining it (`.st-roll {`). A class used as a
 * context (`.st-person .wk-rings`) or with a state (`.st-page[data-part="back"]`) is a
 * deliberate reach into another piece, and stays allowed.
 */
function stylesheets(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return stylesheets(path)
    return name.endsWith(".css") ? [path] : []
  })
}

describe("the site's classes", () => {
  it("are each defined in one stylesheet", () => {
    const root = process.cwd()
    const owners = new Map<string, Set<string>>()
    for (const file of [
      ...stylesheets(join(root, "components")),
      ...stylesheets(join(root, "app")),
    ]) {
      const css = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
      for (const [, selectors] of css.matchAll(/(?:^|[{};])\s*([^{}@;]+?)\s*\{/g)) {
        for (const selector of selectors!.split(",")) {
          const bare = /^\.(st-[a-z0-9-]+)$/.exec(selector.trim())
          if (!bare) continue
          const files = owners.get(bare[1]!) ?? new Set<string>()
          files.add(relative(root, file))
          owners.set(bare[1]!, files)
        }
      }
    }
    const shared = [...owners]
      .filter(([, files]) => files.size > 1)
      .map(([name, files]) => `.${name}: ${[...files].join(", ")}`)
    expect(shared).toEqual([])
  })
})
