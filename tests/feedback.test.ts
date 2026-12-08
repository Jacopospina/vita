import { appendFileSync, mkdtempSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { spawnSync } from "node:child_process"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

// What product agents note in vita/feedback.md has to reach Vita (docs/decisions/agent-debriefs.md).
const cli = resolve("bin/vita.mjs")
const product = mkdtempSync(join(tmpdir(), "vita-feedback-"))
const file = join(product, "vita/feedback.md")
const vita = (...args: string[]) => spawnSync(process.execPath, [cli, ...args], { cwd: product, encoding: "utf8" }).stdout

beforeAll(() => {
  vita("init", "--no-install", "--no-skills", "--no-hook")
})
afterAll(() => rmSync(product, { recursive: true, force: true }))

describe("vita feedback", () => {
  it("is seeded by init, and the shape it shows is never an entry", () => {
    expect(readFileSync(file, "utf8")).toBe(readFileSync("templates/feedback.template.md", "utf8"))
    expect(vita("feedback")).toContain("nothing yet")
  })

  it("reads entries newest first, and --since keeps only the newer ones", () => {
    appendFileSync(file, "\n## 2026-12-01: Import\n\n- **Missing.** A stepper.\n\n## 2026-12-08: Roles\n\n- **Missing.** A role picker.\n")
    const all = vita("feedback")
    expect(all.indexOf("Roles")).toBeGreaterThan(-1)
    expect(all.indexOf("Roles")).toBeLessThan(all.indexOf("Import"))
    expect(all).not.toContain("what you built")
    const recent = vita("feedback", "--since=2026-12-05")
    expect(recent).toContain("Roles")
    expect(recent).not.toContain("Import")
  })

  it("is added by update to a product that predates it, and never rewritten", () => {
    const written = readFileSync(file, "utf8")
    vita("update", "--no-skills", "--no-hook")
    expect(readFileSync(file, "utf8")).toBe(written)
    rmSync(file)
    vita("update", "--no-skills", "--no-hook")
    expect(readFileSync(file, "utf8")).toBe(readFileSync("templates/feedback.template.md", "utf8"))
  })
})
