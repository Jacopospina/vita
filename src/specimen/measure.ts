import * as React from "react"
import { syncWarmth } from "@/registry/lib/appearance"

/*
 * The specimen shows what the browser renders, not what a file says: knobs read back from theme.css, tokens resolved
 * to pixels and colours. One version number moves whenever any of that can change (theme.css saved, light or dark,
 * a font arriving), and every readout re-reads on it.
 */
let version = 0
const listeners = new Set<() => void>()

function settle() {
  requestAnimationFrame(() => {
    // Warmth is a layer drawn over the page by script, so it is redrawn from the knob before anything is read.
    syncWarmth()
    version++
    listeners.forEach((l) => l())
  })
}

export function watchTheme(hot?: { on: (event: string, cb: () => void) => void }) {
  syncWarmth()
  new MutationObserver(settle).observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "data-vita-preset"] })
  hot?.on("vite:afterUpdate", settle)
  document.fonts?.addEventListener("loadingdone", settle)
}

/** Re-renders the caller whenever the theme may have changed. */
export function useThemeVersion() {
  return React.useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => version,
  )
}

/* ---------------- reading the theme ---------------- */

/** A knob from theme.css, as the page computes it (var() already substituted). */
export const knob = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

/** The first family of a font stack, unquoted: the face the theme asks for. */
export const firstFamily = (stack: string) => (stack.split(",")[0] ?? "").trim().replace(/^["']|["']$/g, "")

// One hidden element does every measurement, inside a zero-size box so a wide value never scrolls the page.
let holder: HTMLDivElement | null = null
function probe() {
  if (!holder?.isConnected) {
    holder = document.createElement("div")
    holder.setAttribute("aria-hidden", "true")
    holder.style.cssText = "position:fixed;top:0;left:0;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none"
    holder.append(document.createElement("div"))
    document.body.append(holder)
  }
  const el = holder.firstElementChild as HTMLDivElement
  el.removeAttribute("class")
  el.removeAttribute("style")
  // Vita animates size, type and colour on every element; mid-transition, a read returns the old value.
  el.style.transition = "none"
  return el
}

/** A CSS length as the browser lays it out, in px. */
export function px(length: string) {
  const el = probe()
  el.style.width = length
  return el.getBoundingClientRect().width
}

/** A CSS time, in ms. Read as an animation duration: booting and theme swaps force every transition to none. */
export function ms(time: string) {
  const el = probe()
  el.style.animationDuration = time
  return parseFloat(getComputedStyle(el).animationDuration) * 1000
}

/** Font size, line height and weight of an element with these classes. */
export function typeOf(className: string) {
  const el = probe()
  el.className = className
  const cs = getComputedStyle(el)
  return { size: parseFloat(cs.fontSize), leading: cs.lineHeight.endsWith("px") ? parseFloat(cs.lineHeight) : NaN, weight: cs.fontWeight }
}

/* ---------------- colour ---------------- */

export type RGB = [number, number, number]

let ctx: CanvasRenderingContext2D | null = null
function canvas() {
  if (!ctx) {
    const c = document.createElement("canvas")
    c.width = c.height = 1
    ctx = c.getContext("2d", { willReadFrequently: true })
  }
  return ctx
}

/** A token's colour as the browser computes it, in the browser's own notation. */
function tokenColour(token: string) {
  const el = probe()
  el.style.color = `var(--vita-${token})`
  return getComputedStyle(el).color
}

/** The colour on screen when these tokens are painted one over another, bottom first (translucent ones blend). */
export function paint(...tokens: string[]): RGB {
  const c = canvas()
  if (!c) return [0, 0, 0]
  c.clearRect(0, 0, 1, 1)
  for (const t of tokens) {
    c.fillStyle = tokenColour(t)
    c.fillRect(0, 0, 1, 1)
  }
  const [r, g, b] = c.getImageData(0, 0, 1, 1).data
  return [r, g, b]
}

export const hex = (c: RGB) => `#${c.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase()}`

const channel = (v: number) => {
  const c = v / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}
const luminance = ([r, g, b]: RGB) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)

/** WCAG contrast ratio, 1 to 21. */
export function contrast(a: RGB, b: RGB) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/* ---------------- fonts ---------------- */

const generic = new Set(["serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui", "ui-sans-serif", "ui-serif", "ui-monospace", "math", "emoji"])

/** Whether a family really renders rather than a quiet fallback: set in that face, the same text changes width. */
export function hasFont(family: string) {
  if (!family || generic.has(family)) return true
  const c = canvas()
  if (!c) return true
  const text = "mmmmmmmmmmlli1WQgy"
  return ["monospace", "serif"].some((fallback) => {
    c.font = `48px ${fallback}`
    const plain = c.measureText(text).width
    c.font = `48px "${family}", ${fallback}`
    return c.measureText(text).width !== plain
  })
}
