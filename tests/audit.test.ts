import { describe, it, expect } from "vitest"
import { spawnSync } from "node:child_process"
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

type Violation = { rule: string; line: number; match?: string }

describe("vita-audit", () => {
  const r = spawnSync(process.execPath, ["scripts/vita-audit.mjs", "tests/fixtures", "--json"], { encoding: "utf8" })
  const out = JSON.parse(r.stdout) as { violations: Violation[] }
  const rules = new Set(out.violations.map((v) => v.rule))

  it("fails the build on violations", () => expect(r.status).toBe(1))
  for (const rule of ["foreign-icons", "foreign-ui", "raw-color", "palette-color", "arbitrary-value", "type-size", "off-scale-spacing", "raw-shape", "raw-motion", "dark-variant", "inline-style", "raw-element", "taxonomy", "spinner", "square-corner", "hype", "liquid-off", "double-chevron"])
    it(`catches ${rule}`, () => expect(rules.has(rule)).toBe(true))
  it("honours a designer-approved vita-allow with a reason", () => {
    expect(out.violations.some((v) => v.rule === "raw-element" && v.line === 9)).toBe(false)
    expect(out.violations.some((v) => v.rule === "hype" && v.line === 20)).toBe(false)
  })
  it("reads hype in JSX text and in text props, apostrophes and entities included", () => {
    const matches = out.violations.filter((v) => v.rule === "hype").map((v) => v.match)
    expect(matches.sort()).toEqual(["Powerful", "not just a dashboard, it's", "seamlessly"])
  })
  it("lets a product switch hype off, and only hype", () => {
    const product = mkdtempSync(path.join(tmpdir(), "vita-audit-"))
    writeFileSync(path.join(product, "vita.config.json"), JSON.stringify({ audit: { hype: false } }))
    const off = spawnSync(process.execPath, [path.resolve("scripts/vita-audit.mjs"), path.resolve("tests/fixtures"), "--json"], { cwd: product, encoding: "utf8" })
    rmSync(product, { recursive: true })
    const offRules = new Set((JSON.parse(off.stdout) as { violations: Violation[] }).violations.map((v) => v.rule))
    expect(offRules.has("hype")).toBe(false)
    expect(offRules.has("raw-color")).toBe(true)
  })
  it("passes the playground (dogfooding)", () => {
    expect(spawnSync(process.execPath, ["scripts/vita-audit.mjs"], { encoding: "utf8" }).status).toBe(0)
  })
})
