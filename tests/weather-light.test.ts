import { describe, it, expect } from "vitest"
import { weatherLight } from "@/registry/lib/appearance"
import { weatherStrength, weatherTint } from "@/registry/hooks/use-weather-tint"

describe("weather light", () => {
  it("puts a temperature in one of three states", () => {
    expect(weatherTint(14.9)).toBe("cold")
    expect(weatherTint(15)).toBe("none")
    expect(weatherTint(17.9)).toBe("none")
    expect(weatherTint(18)).toBe("warm")
  })

  it("shows from the first degree past a band's edge and is full at 0 °C or 32 °C", () => {
    expect(weatherStrength(16)).toBe(0)
    expect(weatherStrength(14.9)).toBe(0.4)
    expect(weatherStrength(18)).toBe(0.4)
    expect(weatherStrength(5)).toBe(0.8)
    expect(weatherStrength(0)).toBe(1)
    expect(weatherStrength(-12)).toBe(1)
    expect(weatherStrength(32)).toBe(1)
    expect(weatherStrength(41)).toBe(1)
  })

  it("moves in 0.05 steps, so the page fades only when the day changes a step", () => {
    for (let c = -5; c <= 40; c += 0.3) expect(Math.round(weatherStrength(c) * 20) / 20).toBe(weatherStrength(c))
    expect(weatherStrength(10)).toBe(weatherStrength(10.2))
  })

  it("leans the whites, never tints them: icy on a cold day, cream on a warm one", () => {
    const cold = weatherLight("cold", 1).white
    const warm = weatherLight("warm", 1).white
    expect(cold[2]).toBe(1)
    expect(cold[0]).toBeLessThan(cold[1])
    expect(warm[0]).toBe(1)
    expect(warm[2]).toBeLessThan(warm[1])
    // The eye adapts to most of the light: even the full day keeps every channel near white.
    for (const v of [...cold, ...warm]) expect(v).toBeGreaterThan(0.94)
  })

  it("puts the day in the darks: blue-black on a cold day, brown-black on a warm one", () => {
    const cold = weatherLight("cold", 1).air
    const warm = weatherLight("warm", 1).air
    expect(cold[2]).toBeGreaterThan(cold[0])
    expect(warm[0]).toBeGreaterThan(warm[2])
    for (const v of [...cold, ...warm]) expect(v).toBeLessThan(0.06)
  })

  it("quiets colours on cold days only", () => {
    expect(weatherLight("cold", 1).mute).toBeCloseTo(0.14)
    expect(weatherLight("cold", 0.5).mute).toBeCloseTo(0.07)
    expect(weatherLight("warm", 1).mute).toBe(0)
  })

  it("grows with strength and is nothing at 0", () => {
    const none = weatherLight("cold", 0)
    for (const v of none.white) expect(v).toBeCloseTo(1, 6)
    expect(none.air).toEqual([0, 0, 0])
    expect(none.mute).toBe(0)
    expect(weatherLight("cold", 1).white[0]).toBeLessThan(weatherLight("cold", 0.4).white[0])
    expect(weatherLight("warm", 1).air[0]).toBeGreaterThan(weatherLight("warm", 0.4).air[0])
  })
})
