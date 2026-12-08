import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { spawnSync } from "node:child_process"
import { afterAll, describe, expect, it } from "vitest"

// The docs tell product agents to import hooks from the components folder, so init has to put every one there.
const product = mkdtempSync(join(tmpdir(), "vita-init-"))
afterAll(() => rmSync(product, { recursive: true, force: true }))

describe("vita init", () => {
  it("installs every hook, even one no component imports", () => {
    spawnSync(process.execPath, [resolve("bin/vita.mjs"), "init", "--no-install", "--no-skills", "--no-hook"], { cwd: product })
    const missing = readdirSync("src/registry/hooks").filter((f) => !existsSync(join(product, "src/components/vita/hooks", f)))
    expect(missing).toEqual([])
  })
})
