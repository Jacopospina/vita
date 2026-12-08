import { execSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import list from "../scripts/hype.json"

// Hype describes nothing, and filler in a knowledge base breeds more filler, so Vita's own text never carries it
// (docs/ways-of-working/writing.md). vita-audit holds a product's UI copy to the same list.
const hype = list.map((h) => ({ ...h, re: new RegExp(h.match, "i") }))
const found = (text: string) => hype.filter((h) => h.re.test(text)).map((h) => h.hype)

describe("hype", () => {
  it("keeps Vita's own text free of hype", () => {
    const files = execSync("git ls-files docs skills templates AGENTS.md README.md", { encoding: "utf8" })
      .split("\n")
      // The changelog timeline is rebuilt from commit messages, and no edit can change those.
      .filter((f) => /\.(md|json)$/.test(f) && f !== "docs/changelog.json")
    const offenders: string[] = []
    for (const f of files)
      readFileSync(f, "utf8").split("\n").forEach((line, i) => {
        // The writing guide's own list names the words it bans.
        if (f === "docs/ways-of-working/writing.md" && line.startsWith("- **Hype.**")) return
        for (const h of hype) {
          const m = h.re.exec(line)
          if (m) offenders.push(`${f}:${i + 1} "${m[0]}": say ${h.use}`)
        }
      })
    expect(offenders).toEqual([])
  })

  it("catches the not-just turn, in one sentence or two", () => {
    expect(found("It's not just a customer, it's a relationship.")).toEqual(["not just X, it's Y"])
    expect(found("This isn’t just a tool. It’s a teammate.")).toEqual(["not just X, it's Y"])
    expect(found("Not just fast but reliable")).toEqual(["not just X, it's Y"])
    expect(found("We're not just a vendor, we're your partner.")).toEqual(["not just X, it's Y"])
    expect(found("You’re not just a user. You are a partner.")).toEqual(["not just X, it's Y"])
  })

  it("leaves a plain contrast alone", () => {
    expect(found("People wanted to pin a state, not just disable it.")).toEqual([])
    expect(found("Recommend, don't just comply. Answer with the best pattern.")).toEqual([])
    expect(found("Check its neighbours, not just the item: a field that fills the row closes the gap.")).toEqual([])
    expect(found("Not just yet, but soon.")).toEqual([])
  })
})
