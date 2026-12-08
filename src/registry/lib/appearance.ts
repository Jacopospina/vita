/**
 * Appearance changes that touch every token at once (theme, preset, weather tint, theme knobs) must not run as
 * thousands of per-element transitions, that's what made switching theme lag. Two tools:
 *
 *   swapAppearance(apply)       one GPU cross-fade of the whole page (View Transitions), per-element transitions off
 *   withoutTransitions(apply)   apply instantly (continuous input like a slider being dragged)
 *
 * Page load: `bootAppearance()` keeps transitions off until fonts and layout have settled, so nothing glides into
 * place from its pre-layout position. Call it before the first render.
 */
const SWAP = "data-vita-swapping"
const BOOT = "data-vita-booting"

const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false

export function withoutTransitions(apply: () => void) {
  const root = document.documentElement
  const swapping = root.hasAttribute(SWAP)
  root.setAttribute(SWAP, "")
  apply()
  void getComputedStyle(root).color // flush styles with transitions off
  if (!swapping) root.removeAttribute(SWAP) // a cross-fade in flight keeps its swap
}

let swaps = 0

export function swapAppearance(apply: () => void) {
  const root = document.documentElement
  const start = (document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } }).startViewTransition
  if (!start || root.hasAttribute(BOOT) || reducedMotion() || document.visibilityState !== "visible") return withoutTransitions(apply)
  const swap = ++swaps
  root.setAttribute(SWAP, "")
  // A swap started during another skips it. Only the latest may end the swap, or it would snap instead of fading.
  start.call(document, apply).finished.finally(() => {
    if (swap === swaps) root.removeAttribute(SWAP)
  })
}

/**
 * Dev only: Vite re-injects CSS on every hot update. Without this, each style edit makes every element transition
 * from its momentarily-unstyled state, things "fly in from the top left" while you work.
 */
export function guardHotStyleUpdates(hot: { on: (event: string, cb: () => void) => void } | undefined) {
  if (!hot) return
  const root = document.documentElement
  let t = 0
  hot.on("vite:beforeUpdate", () => {
    window.clearTimeout(t)
    root.setAttribute(SWAP, "")
  })
  hot.on("vite:afterUpdate", () => {
    window.clearTimeout(t)
    t = window.setTimeout(() => root.removeAttribute(SWAP), 400)
  })
}

export function bootAppearance() {
  const root = document.documentElement
  root.setAttribute(BOOT, "")
  // Settled = the window has loaded AND the fonts it started loading are in (fonts.ready resolves early if checked
  // before any font request), plus a beat for the last reflow. Capped, so a stuck font never blocks motion.
  const loaded = document.readyState === "complete" ? Promise.resolve() : new Promise((r) => window.addEventListener("load", r, { once: true }))
  const settled = loaded.then(() => document.fonts?.ready)
  Promise.race([settled, new Promise((r) => setTimeout(r, 3000))]).then(() => setTimeout(() => root.removeAttribute(BOOT), 250))
}

/** The colour of light at a temperature in kelvin (a black body), as 0 to 1 RGB. */
function kelvinRgb(k: number) {
  const t = k / 100
  const c = (v: number) => Math.min(1, Math.max(0, v / 255))
  const r = t <= 66 ? 255 : 329.698727446 * (t - 60) ** -0.1332047592
  const g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * (t - 60) ** -0.0755148492
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307
  return [c(r), c(g), c(b)]
}

/**
 * Warmth is the screen's colour temperature, like a display's warm setting: daylight (6500 K) is neutral, warmth 1
 * is about 4000 K, warmth -1 about 10000 K (even steps in mireds, the scale the eye reads evenly). The white point
 * is that light divided by daylight's, times the whites of the weather's light (setWeatherLight), multiplied over the
 * screen (vita.css): only the colour of the light changes, never a hue. The layer exists only while the screen leans,
 * so a neutral screen never pays for the blend. Call after changing --vita-warmth.
 */
export function syncWarmth() {
  const root = document.documentElement
  const cs = getComputedStyle(root)
  const w = Math.max(-1, Math.min(1, parseFloat(cs.getPropertyValue("--vita-warmth")) || 0))
  const mireds = 1e6 / 6500 + (w > 0 ? w * 96 : w * 54)
  const light = kelvinRgb(1e6 / mireds), day = kelvinRgb(6500)
  const ratio = light.map((v, i) => v / day[i])
  const weather = cs.getPropertyValue("--vita-weather-white").trim().split(/\s+/).map(Number)
  const mixed = ratio.map((v, i) => v * (weather[i] > 0 ? weather[i] : 1))
  const top = Math.max(...mixed)
  const white = mixed.map((v) => v / top) // the brightest channel stays full: the light leans, it never dims
  root.toggleAttribute("data-vita-warmth", white.some((v) => v < 0.999))
  root.style.setProperty("--vita-white-point", `rgb(${white.map((v) => Math.round(v * 255)).join(" ")})`)
}

type Rgb = [number, number, number]

/** CIE daylight at a colour temperature (4000 to 25000 K) as linear sRGB, at the luminance of white. */
function daylightRgb(k: number): Rgb {
  const x = k <= 7000 ? -4.607e9 / k ** 3 + 2.9678e6 / k ** 2 + 99.11 / k + 0.244063 : -2.0064e9 / k ** 3 + 1.9018e6 / k ** 2 + 247.48 / k + 0.23704
  const y = -3 * x * x + 2.87 * x - 0.275
  const X = x / y, Z = (1 - x - y) / y
  return [3.2404542 * X - 1.5371385 - 0.4985314 * Z, -0.969266 * X + 1.8760108 + 0.041556 * Z, 0.0556434 * X - 0.2040259 + 1.0572252 * Z]
}

const D65 = daylightRgb(6504)
/** Daylight relative to the screen's own white (D65), so 6504 K is exactly 1, 1, 1. */
const daylight = (k: number) => daylightRgb(k).map((v, i) => v / D65[i]) as Rgb
/** Part of the way from neutral daylight to a colour temperature, in mireds (even steps for the eye). */
const toward = (k: number, strength: number) => 1e6 / (1e6 / 6504 + strength * (1e6 / k - 1e6 / 6504))
const encode = (l: number) => (l <= 0.0031308 ? 12.92 * l : 1.055 * l ** (1 / 2.4) - 0.055)

/** The day's light at full strength: an overcast winter sky, a low summer sun. */
const LIGHT_K = { cold: 9000, warm: 5000 }
/** The light in the shadows: the open sky's blue on a cold day, a low sun's amber on a warm one. */
const AIR_K = { cold: 14000, warm: 4000 }
const ADAPTED = 0.8 // the eye adapts to most of the light: white paper still looks white outdoors
const GLARE = 0.0028 // the share of the day's light a screen reflects
const MUTE = 0.14 // dim days quiet colours (the Hunt effect)

export type WeatherLight = { white: Rgb; air: Rgb; mute: number }

/**
 * The light of a cold or warm day at a strength from 0 (none) to 1. `white` is what the eye doesn't adapt away: icy on
 * a cold day, cream on a warm one. `air` is the day's light reflected by the screen, which only shows in the dark:
 * blue-black or brown-black. `mute` is how much colour a cold day's dim light takes away. Colours are sRGB, 0 to 1.
 */
export function weatherLight(state: "cold" | "warm", strength: number): WeatherLight {
  const s = Math.max(0, Math.min(1, strength))
  const light = daylight(toward(LIGHT_K[state], s)).map((v) => v ** (1 - ADAPTED))
  const top = Math.max(...light)
  const air = daylight(toward(AIR_K[state], s))
  const lum = 0.2126 * air[0] + 0.7152 * air[1] + 0.0722 * air[2]
  return {
    white: light.map((v) => (v / top) ** (1 / 2.2)) as Rgb,
    air: air.map((v) => encode((Math.max(0, v) / lum) * GLARE * s)) as Rgb,
    mute: state === "cold" ? MUTE * s : 0,
  }
}

/**
 * Puts the day's light on the screen, or takes it away (null). Its whites join the theme's warmth in the one white
 * point (syncWarmth); its air and mute are layers of their own (vita.css) that exist only while they have work to do.
 */
export function setWeatherLight(light: WeatherLight | null) {
  const root = document.documentElement
  root.style.setProperty("--vita-weather-white", (light?.white ?? [1, 1, 1]).join(" "))
  root.style.setProperty("--vita-weather-air", `rgb(${(light?.air ?? [0, 0, 0]).map((v) => Math.round(v * 255)).join(" ")})`)
  root.style.setProperty("--vita-weather-mute", String(light?.mute ?? 0))
  root.toggleAttribute("data-vita-weather", !!light && light.air.some((v) => v >= 0.002))
  root.toggleAttribute("data-vita-weather-mute", !!light && light.mute > 0.001)
  syncWarmth()
}
