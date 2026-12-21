import { describe, expect, it } from "vitest"
import { isNew, manifest, NEW_FOR_DAYS } from "@/playground/manifest"

describe("New pages in the docs nav", () => {
  const added = Date.parse("2026-12-21")
  const day = 24 * 60 * 60 * 1000

  it("marks a page New from the day it was added until a month later", () => {
    const entry = { slug: "x", title: "X", added: "2026-12-21" }
    expect(isNew(entry, added)).toBe(true)
    expect(isNew(entry, added + (NEW_FOR_DAYS - 1) * day)).toBe(true)
    expect(isNew(entry, added + NEW_FOR_DAYS * day)).toBe(false)
  })

  it("never marks a page with no date", () => {
    expect(isNew({ slug: "x", title: "X" }, added)).toBe(false)
  })

  it("dates every page as a calendar day", () => {
    const dated = Object.values(manifest)
      .flat()
      .filter((e) => e.added)
    expect(dated.length).toBeGreaterThan(0)
    for (const e of dated) expect(e.added).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})
