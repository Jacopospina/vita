/**
 * The checks a page passes in a real browser, shared by `pnpm visual` (Vita's own pages) and `vita visual` (a
 * product's pages), so both hold one bar:
 *   1. Errors, nothing on the page throws uncaught, because a page that crashed renders blank and passes the rest.
 *   2. Layout, the page fits the window (no phantom or sideways scroll) and nothing glides into place after load.
 *   3. Accessibility, axe-core (WCAG 2 A/AA); serious and critical issues count.
 * Pages open in your installed Chrome with reduced motion, so they settle; no browser is downloaded.
 */
import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"

// bypassCSP: a page's content security policy would otherwise block the injected axe script.
const settled = { reducedMotion: "reduce", colorScheme: "light", bypassCSP: true }
export const sizes = {
  desktop: { ...settled, viewport: { width: 1440, height: 900 } },
  phone: { ...settled, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
}

function find(dirs, names, load) {
  for (const dir of dirs) {
    const require = createRequire(path.join(dir, "package.json"))
    for (const name of names) {
      try {
        const found = load(require, name)
        if (found) return found
      } catch { /* not installed in this folder */ }
    }
  }
  return null
}

/** The browser driver and axe, from the first folder that has them; `missing` names what to install. */
export function tools(dirs) {
  const chromium = find(dirs, ["playwright-core", "playwright", "@playwright/test"], (require, name) => require(name).chromium)
  const axe = find(dirs, ["axe-core"], (require, name) => fs.readFileSync(require.resolve(`${name}/axe.min.js`), "utf8"))
  return { chromium, axe, missing: [!chromium && "playwright-core", !axe && "axe-core"].filter(Boolean) }
}

export async function launch(chromium) {
  try {
    return await chromium.launch({ channel: "chrome", headless: true })
  } catch (error) {
    if (/distribution 'chrome' is not found/.test(error.message)) throw new Error("Chrome isn't installed: install Google Chrome, or run `npx playwright install chrome`.")
    throw error
  }
}

const thrown = new WeakMap()

/** Loads the page, then waits out the boot window and entrances so the checks see it settled. */
export async function open(page, url) {
  const errors = new Set()
  thrown.set(page, errors)
  // Listening starts before the page loads, so an error thrown while it boots counts too.
  page.on("pageerror", (error) => errors.add(error.message.split("\n")[0]))
  // A minute, not the default half: a dev server compiles each page on its first visit, and a busy machine is slower.
  const response = await page.goto(url, { waitUntil: "load", timeout: 60_000 })
  await page.waitForTimeout(1200)
  return response
}

/** Every problem on the open page, one line each. */
export async function check(page, axe) {
  const layout = await page.evaluate(() => {
    const root = document.documentElement
    const glides = document.getAnimations().filter((a) => {
      const kf = a.effect?.getKeyframes?.() ?? []
      return kf.some((k) => k.translate && k.translate !== "0px 0px" && k.composite === "add")
    }).length
    // clientWidth, not innerWidth: a phone zooms out to fit a page wider than the screen, and innerWidth grows with it.
    return { tall: root.scrollHeight - window.innerHeight, wide: root.scrollWidth - root.clientWidth, glides }
  })
  const problems = [...(thrown.get(page) ?? [])].map((message) => `uncaught error: ${message}`)
  if (layout.tall > 1) problems.push(`page is ${layout.tall}px taller than the window (phantom scroll)`)
  if (layout.wide > 1) problems.push(`page is ${layout.wide}px wider than the window (sideways scroll)`)
  if (layout.glides) problems.push(`${layout.glides} element(s) gliding into place after load`)
  await page.addScriptTag({ content: axe })
  const violations = await page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] } })
    return r.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id} (${v.impact}, ${v.nodes.length}): ${v.help}`)
  })
  return [...problems, ...violations.map((v) => `a11y ${v}`)]
}
