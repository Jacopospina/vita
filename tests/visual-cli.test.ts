import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { spawnSync } from "node:child_process"
import { afterAll, describe, expect, it } from "vitest"

// An agent reads the exit code, so `vita visual` fails out loud before it ever opens a browser.
const cli = resolve("bin/vita.mjs")
const products: string[] = []
afterAll(() => products.forEach((dir) => rmSync(dir, { recursive: true, force: true })))

function visual(files: Record<string, unknown>, ...args: string[]) {
  const product = mkdtempSync(join(tmpdir(), "vita-visual-"))
  products.push(product)
  for (const [name, content] of Object.entries(files)) writeFileSync(join(product, name), JSON.stringify(content))
  return spawnSync(process.execPath, [cli, "visual", ...args], { cwd: product, encoding: "utf8" })
}

describe("vita visual", () => {
  it("asks for the dev server when none is named, set or there to start", () => {
    const r = visual({})
    expect(r.status).toBe(1)
    expect(r.stdout).toContain("usage: vita visual")
  })

  it("reads the server from vita.config.json and says when nothing answers there", () => {
    const r = visual({ "vita.config.json": { visual: { url: "http://127.0.0.1:9", pages: ["/"] } } })
    expect(r.status).toBe(1)
    expect(r.stdout).toContain("nothing answers at http://127.0.0.1:9")
  })

  it("asks for the whole address when vita.config.json leaves out http://", () => {
    const r = visual({ "vita.config.json": { visual: { url: "localhost:5173" } } })
    expect(r.status).toBe(1)
    expect(r.stdout).toContain("localhost:5173 isn't a full web address: write it like http://localhost:5173")
  })

  it("says so when the dev script it starts prints no address", () => {
    const r = visual({ "package.json": { scripts: { dev: "node -e 0" } } })
    expect(r.status).toBe(1)
    expect(r.stdout).toContain("your dev script gave no local address")
  })

  it("gives a script an error, never a problem list it could read as clean", () => {
    const r = visual({}, "--json")
    expect(r.status).toBe(1)
    expect(JSON.parse(r.stdout)).toEqual({ error: expect.stringContaining("usage: vita visual") })
  })
})
