import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { spawnSync } from "node:child_process"
import { afterAll, describe, expect, it } from "vitest"

// An agent reads the exit code, so `vita visual` fails out loud before it ever opens a browser.
const cli = resolve("bin/vita.mjs")
const product = mkdtempSync(join(tmpdir(), "vita-visual-"))
const visual = () => spawnSync(process.execPath, [cli, "visual"], { cwd: product, encoding: "utf8" })
afterAll(() => rmSync(product, { recursive: true, force: true }))

describe("vita visual", () => {
  it("asks for the dev server when none is named or set", () => {
    const r = visual()
    expect(r.status).toBe(1)
    expect(r.stdout).toContain("usage: vita visual")
  })

  it("reads the server from vita.config.json and says when nothing answers there", () => {
    writeFileSync(join(product, "vita.config.json"), JSON.stringify({ visual: { url: "http://127.0.0.1:9", pages: ["/"] } }))
    const r = visual()
    expect(r.status).toBe(1)
    expect(r.stdout).toContain("nothing answers at http://127.0.0.1:9")
  })
})
