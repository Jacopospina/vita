import * as React from "react"
import { readCoords, type Coords } from "@/registry/hooks/use-sun-theme"
import { setWeatherLight, swapAppearance, weatherLight } from "@/registry/lib/appearance"

/**
 * useWeatherTint, the screen takes the light of the day outside where the user is, in one of THREE states:
 *   cold   (below 15 °C)   a cold day's light: icy whites, blue-black darks, quieter colours
 *   none   (15–18 °C)      neutral
 *   warm   (18 °C and up)  a warm day's light: cream whites, brown-black darks
 * Light, not a tint (weatherLight): the eye adapts to most of it, so whites only lean, every colour keeps its hue and
 * the darks carry the day. It joins the theme's own warmth (--vita-warmth) in the one white point.
 * Strength grows with the weather: clear from a band's edge, full at 0 °C or 32 °C. A fixed mode is a typical day
 * (5 °C or 27 °C).
 * Mode: "none" (the default: neutral, off until someone turns it on), "dynamic" (changes with the reading), or a
 * fixed "cold" / "warm". Remembered on this device.
 *
 * Temperature: the current reading for the user's area from Open-Meteo (no key; the position is rounded to
 * ~10 km before it leaves the device), cached for 30 minutes. Offline or blocked → a seasonal estimate.
 *
 *   const { mode, setMode, celsius, tint, strength } = useWeatherTint()
 */
const PREF = "vita-weather-tint"
const CACHE = "vita-weather"
const TTL = 30 * 60 * 1000
const COLD_BELOW = 15
const WARM_FROM = 18
const ONSET = 0.4 // the strength at a band's edge: a state you can see, never a guess
const FULL_COLD = 0
const FULL_WARM = 32
const FIXED = { cold: 5, warm: 27 } as const
const STEPS = 20 // strength moves in 0.05 steps: a smaller change isn't worth a cross-fade

export type WeatherTint = "none" | "cold" | "warm"
export type WeatherTintMode = "dynamic" | WeatherTint

/** Which of the three states a temperature puts the screen in. */
export function weatherTint(celsius: number): WeatherTint {
  return celsius < COLD_BELOW ? "cold" : celsius >= WARM_FROM ? "warm" : "none"
}

/** How strongly a temperature's day shows, 0 (none) to 1, in 0.05 steps. */
export function weatherStrength(celsius: number) {
  const tint = weatherTint(celsius)
  if (tint === "none") return 0
  const t = tint === "cold" ? (COLD_BELOW - celsius) / (COLD_BELOW - FULL_COLD) : (celsius - WARM_FROM) / (FULL_WARM - WARM_FROM)
  return Math.round((ONSET + (1 - ONSET) * Math.min(1, t)) * STEPS) / STEPS
}

/** Without a reading: the season where the user is (mid-latitude yearly cycle, warmest late July / late January). */
export function seasonalEstimate(date: Date, lat: number) {
  const day = (date.getTime() - Date.UTC(date.getUTCFullYear(), 0, 1)) / 86400000
  const phase = Math.cos((2 * Math.PI * (day - 205)) / 365)
  return 13 + 10 * (lat >= 0 ? phase : -phase)
}

function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") as T | null
  } catch {
    return null
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* private mode: just for this visit */
  }
}

async function currentTemperature({ lat, lon }: Coords, signal: AbortSignal): Promise<number> {
  const cached = read<{ t: number; at: number; lat: number; lon: number }>(CACHE)
  const la = Math.round(lat * 10) / 10, lo = Math.round(lon * 10) / 10
  if (cached && Date.now() - cached.at < TTL && cached.lat === la && cached.lon === lo) return cached.t
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&current=temperature_2m`, { signal })
    const t = (await r.json())?.current?.temperature_2m
    if (typeof t !== "number") throw new Error("no reading")
    write(CACHE, { t, at: Date.now(), lat: la, lon: lo })
    return t
  } catch (e) {
    if (signal.aborted) throw e
    return seasonalEstimate(new Date(), lat)
  }
}

export function useWeatherTint() {
  const [mode, setModeState] = React.useState<WeatherTintMode>(() => {
    const v = read<string>(PREF)
    return v === "dynamic" || v === "cold" || v === "warm" ? v : "none"
  })
  const [celsius, setCelsius] = React.useState<number | null>(null)

  const setMode = React.useCallback((next: WeatherTintMode) => {
    setModeState(next)
    write(PREF, next)
  }, [])

  React.useEffect(() => {
    if (mode !== "dynamic") return
    const ctl = new AbortController()
    const update = () => currentTemperature(readCoords(), ctl.signal).then(setCelsius, () => {})
    update()
    const t = window.setInterval(update, TTL)
    return () => { ctl.abort(); window.clearInterval(t) }
  }, [mode])

  const tint: WeatherTint | null = mode === "dynamic" ? (celsius === null ? null : weatherTint(celsius)) : mode
  const strength = mode === "dynamic" ? (celsius === null ? 0 : weatherStrength(celsius)) : mode === "none" ? 0 : weatherStrength(FIXED[mode])

  // Neutral and "waiting for a reading" look the same, so moving between them never cross-fades the page.
  const day = tint === "cold" || tint === "warm" ? tint : null
  React.useEffect(() => {
    // One cross-fade for the whole page, not a transition on every element that uses a grey.
    swapAppearance(() => setWeatherLight(day ? weatherLight(day, strength) : null))
  }, [day, strength])

  return { mode, setMode, celsius, tint, strength }
}
