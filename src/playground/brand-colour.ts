/**
 * The brand colour as the theme panel's dial holds it: a hue, a saturation and a lightness, in OKLCH. Saturation is a
 * share of the most vivid colour a screen shows at that hue and lightness (sRGB), so 100% is as vivid as it gets.
 */

/** The lightness the dial's right arc spans, darkest to lightest. */
export const LIGHTNESS = { min: 0.2, max: 0.9 } as const

/** OKLCH to linear sRGB (Ottosson's OKLab). */
function linear(l: number, c: number, h: number): [number, number, number] {
  const a = c * Math.cos((h * Math.PI) / 180)
  const b = c * Math.sin((h * Math.PI) / 180)
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ]
}

/** The most vivid chroma a screen shows at this lightness and hue. */
export function maxChroma(l: number, h: number) {
  let lo = 0
  let hi = 0.4
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2
    if (linear(l, mid, h).every((v) => v >= -1e-4 && v <= 1 + 1e-4)) lo = mid
    else hi = mid
  }
  return lo
}

/** WCAG relative luminance, unclipped, as tokens.css computes it to pick the label (`--_by`). */
function luminance(l: number, c: number, h: number) {
  const [r, g, b] = linear(l, c, h)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** APCA's luminance: channels clipped to the screen, sRGB-encoded, then raised to 2.4 (APCA-W3 0.0.98G). */
function apcaY(l: number, c: number, h: number) {
  const [r, g, b] = linear(l, c, h).map((v) => Math.max(0, 1.055 * Math.min(Math.max(v, 0), 1) ** (1 / 2.4) - 0.055) ** 2.4)
  return 0.2126729 * r + 0.7151522 * g + 0.072175 * b
}

/** APCA lightness contrast (Lc) of text on a background, unsigned: 45 is the floor for bold text, 30 for solid shapes. */
function lc(text: number, bg: number) {
  const soft = (y: number) => (y > 0.022 ? y : y + (0.022 - y) ** 1.414)
  const t = soft(text)
  const b = soft(bg)
  const sapc = Math.abs(b > t ? (b ** 0.56 - t ** 0.57) * 1.14 : (b ** 0.65 - t ** 0.62) * 1.14)
  return sapc < 0.1 ? 0 : (sapc - 0.027) * 100
}

/** Where white drops under Lc 45, in tokens.css's luminance: past it the label turns black (`--_bw`). */
const FLIP = 0.447

/** The light page, the lightest grey. */
const PAGE = apcaY(0.988, 0, 0)

/**
 * How the brand reads: its label in each mode (white or black, as tokens.css picks it) with the label's Lc, and the
 * brand's own Lc on the light page, where icons, borders and fills drawn in it sit. Dark mode lifts the brand as
 * tokens.css does (`--_bld`): a step lighter, and a dark brand up to 0.55, where it shows on black.
 */
export function brandContrast(l: number, c: number, h: number) {
  const label = (ml: number, mc: number, mh: number) => {
    const white = luminance(ml, mc, mh) < FLIP
    return { label: white ? ("white" as const) : ("black" as const), lc: lc(white ? 1 : 0, apcaY(ml, mc, mh)) }
  }
  return { light: label(l, c, h), dark: label(Math.max(l + 0.021, 0.55), c * 0.945, h - 2), page: lc(apcaY(l, c, h), PAGE) }
}
