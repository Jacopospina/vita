import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { brandContrast, LIGHTNESS, maxChroma } from "@/playground/brand-colour"

describe("brand colour", () => {
  it("puts Vita's blue at the edge of what a screen shows: 100% saturation", () => {
    expect(maxChroma(0.603, 257.4)).toBeCloseTo(0.218, 3)
  })
  it("keeps white labels on Vita's blue in both modes, where WCAG 2 would turn them black", () => {
    const { light, dark, page } = brandContrast(0.603, 0.218, 257.4)
    expect([light.label, dark.label]).toEqual(["white", "white"])
    expect(light.lc).toBeGreaterThan(70)
    expect(page).toBeGreaterThan(30)
  })
  it("keeps white on orange and green, and turns black on amber and pastels", () => {
    expect(brandContrast(0.705, 0.187, 47.6).light.label).toBe("white") // orange-500
    expect(brandContrast(0.723, 0.192, 149.6).light.label).toBe("white") // green-500
    expect(brandContrast(0.837, 0.164, 84.4).light.label).toBe("black") // amber-400
    expect(brandContrast(0.9, 0.5 * maxChroma(0.9, 265), 265).light.label).toBe("black")
  })
  it("flags a pastel as too faint on the light page", () => {
    expect(brandContrast(0.9, 0.5 * maxChroma(0.9, 265), 265).page).toBeLessThan(30)
  })
  it("keeps every label at APCA Lc 45 or more, whatever the pick", () => {
    let worst = Infinity
    for (let h = 0; h < 360; h += 5)
      for (let l = LIGHTNESS.min; l <= LIGHTNESS.max + 1e-9; l += 0.01)
        for (const s of [0, 0.5, 1]) {
          const { light, dark } = brandContrast(l, s * maxChroma(l, h), h)
          worst = Math.min(worst, light.lc, dark.lc)
        }
    expect(worst).toBeGreaterThanOrEqual(45)
  })
  it("draws the label and the dark brand in tokens.css the way it predicts them", () => {
    const css = readFileSync("src/styles/tokens.css", "utf8")
    expect(css).toContain("--_bld: max(calc(var(--_bl) + 0.021), 0.55);")
    expect(css).toContain("--vita-primary: oklch(var(--_bld) calc(var(--_bc) * 0.945) calc(var(--_bh) - 2));")
    expect(css).toContain("--_bw: clamp(0, (0.447 - var(--_by)) * 100000, 1);")
    expect(css).toContain("--vita-primary-foreground: oklch(var(--_bw) 0 0);")
    expect(css).toContain("--vita-primary-foreground: oklch(var(--_bwd) 0 0);")
  })
})
