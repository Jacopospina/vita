#!/usr/bin/env node
/**
 * pnpm visual, every docs page in a real browser:
 *   1. Errors, layout and accessibility, the checks in visual-checks.mjs that `vita visual` runs on a product's pages.
 *   2. Screenshots, saved to tests/visual/latest; compared with tests/visual/baseline (pnpm visual --update
 *      accepts them). Changes are listed for review, not failed: live components make pixels noisy.
 * Flags: --update · --only <section/slug>
 */
import fs from "node:fs"
import path from "node:path"
import { createServer } from "vite"
import { tools, launch, sizes, open, check } from "./visual-checks.mjs"

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..")
const args = process.argv.slice(2)
const update = args.includes("--update")
const only = args.includes("--only") ? args[args.indexOf("--only") + 1] : null
const out = path.join(root, "tests/visual")
for (const d of ["latest", "baseline"]) fs.mkdirSync(path.join(out, d), { recursive: true })

const index = JSON.parse(fs.readFileSync(path.join(root, "docs/index.json"), "utf8"))
const pages = [{ id: "home", url: "/#/" }, { id: "showcase", url: "/showcase.html" }, ...index.entries.map((e) => ({ id: `${e.section}-${e.slug}`, url: `/#/${e.section}/${e.slug}` }))]
  .filter((p) => !only || p.id === only.replace("/", "-"))

const server = await createServer({ root, logLevel: "error", server: { port: 0 } })
await server.listen()
const base = server.resolvedUrls.local[0].replace(/\/$/, "")
const { chromium, axe } = tools([root])
const browser = await launch(chromium)
const context = await browser.newContext(sizes.desktop)

const failures = [], changed = []
for (const p of pages) {
  const page = await context.newPage()
  await open(page, base + p.url)
  for (const problem of await check(page, axe)) failures.push(`${p.id}: ${problem}`)
  const file = `${p.id}.png`
  const shot = await page.screenshot({ fullPage: false })
  fs.writeFileSync(path.join(out, "latest", file), shot)
  const baselinePath = path.join(out, "baseline", file)
  if (update || !fs.existsSync(baselinePath)) fs.writeFileSync(baselinePath, shot)
  else if (!fs.readFileSync(baselinePath).equals(shot)) changed.push(p.id)
  await page.close()
  process.stdout.write(".")
}
await browser.close()
await server.close()

console.log(`\n\n${pages.length} pages checked.`)
if (changed.length) console.log(`\nChanged since baseline (review tests/visual/latest, accept with --update):\n  ${changed.join("\n  ")}`)
if (failures.length) {
  console.log(`\n✗ ${failures.length} problem(s):\n  ${failures.join("\n  ")}`)
  process.exit(1)
}
console.log("✓ layout and accessibility clean")
