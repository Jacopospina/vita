import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"

// Text keeps its weight and its focus (Motion → Text choreography): a blur or a weight stepping through its faces
// reads as the letters swelling and thinning.
const css = readFileSync("src/styles/motion.css", "utf8") + readFileSync("src/styles/vita.css", "utf8")

describe("text never blurs or animates its weight", () => {
  it("no keyframe blurs", () => {
    const keyframes = css.match(/@keyframes [\w-]+ \{(?:[^{}]|\{[^{}]*\})*\}/g) ?? []
    expect(keyframes.length).toBeGreaterThan(20)
    expect(keyframes.filter((k) => /filter:\s*blur/.test(k))).toEqual([])
  })
  it("font-weight is in no transition list", () => {
    const lists = css.match(/transition-property:[^;]+;/g) ?? []
    expect(lists.length).toBeGreaterThan(0)
    expect(lists.filter((l) => /font-weight/.test(l))).toEqual([])
  })
})
