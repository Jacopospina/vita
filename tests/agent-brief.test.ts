import path from "node:path"
import { describe, expect, it } from "vitest"
import { brief } from "../scripts/agent-brief"
import index from "../docs/index.json"

const html = brief(path.resolve(import.meta.dirname, ".."))

describe("agent brief", () => {
  it("links every doc to its markdown", () => {
    for (const e of index.entries) expect(html).toContain(`<a href="${e.path}">`)
  })
  it("says what Vita is, what it believes and how it's themed", () => {
    expect(html).toContain("<h1>Vita: the first agentic design system</h1>")
    expect(html).toContain("Animus: the mind.")
    expect(html).toContain("Keep the interaction cost low.")
    expect(html).toContain("<code>--vita-brand-hue</code>")
    expect(html).toContain("<code>muted-foreground</code>")
    expect(html).toContain('<a href="skills/vita-architect/SKILL.md">vita-architect</a>')
  })
  it("points agents at llms.txt and the catalog as data", () => {
    expect(html).toContain('<a href="llms.txt">llms.txt</a>')
    expect(html).toContain('<a href="docs/index.json">docs/index.json</a>')
  })
  it("carries no alert markers, which only the docs app draws", () => {
    expect(html).not.toMatch(/\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/)
  })
})
