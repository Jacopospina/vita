import * as React from "react"
import { Group, Stack } from "@/registry/ui/layout"
import { SwatchPicker } from "@/registry/ui/swatch-picker"
import { Text } from "@/registry/ui/text"
import { Dropdown } from "@/registry/ui/dropdown"
import { Button } from "@/registry/ui/button"
import { toast } from "@/registry/ui/notification"
import { Separator } from "@/registry/ui/separator"
import { swapAppearance, syncWarmth, withoutTransitions } from "@/registry/lib/appearance"
import type { useWeatherTint } from "@/registry/hooks/use-weather-tint"
import { RightPanel } from "@/registry/ui/ui-shell"
import { MiniColor, MiniGlow } from "@/registry/ui/mini-chart"
import { Label } from "@/registry/ui/form"
import { Icon, SwapIcon } from "@/registry/ui/icon"
import { Tooltip } from "@/registry/ui/tooltip"
import { cn } from "@/registry/lib/utils"
import { Moon, Sun, PartlyCloudy, AccessibilityColorFilled } from "@/registry/icons"
import { brandContrast, LIGHTNESS, maxChroma } from "./brand-colour"

/** Live editor for the theme.css knobs. Writes CSS custom properties on <html>. */
const knobs = [
  { key: "--vita-brand-hue", label: "Brand hue", min: 0, max: 360, step: 0.1, def: 257.4, unit: "" },
  { key: "--vita-brand-chroma", label: "Brand chroma", min: 0, max: 0.3, step: 0.001, def: 0.218, unit: "" },
  { key: "--vita-brand-lightness", label: "Brand lightness", min: LIGHTNESS.min, max: LIGHTNESS.max, step: 0.001, def: 0.603, unit: "" },
  { key: "--vita-neutral-hue", label: "Neutral hue", min: 0, max: 360, step: 1, def: 286, unit: "" },
  { key: "--vita-neutral-chroma", label: "Neutral tint", min: 0, max: 0.03, step: 0.001, def: 0, unit: "" },
  { key: "--vita-warmth", label: "Warmth", min: -1, max: 1, step: 0.01, def: 0, unit: "" },
  { key: "--vita-radius", label: "Corner radius", min: 0, max: 1.25, step: 0.125, def: 0.5, unit: "rem" },
  { key: "--vita-density", label: "Density", min: 0.8, max: 1.25, step: 0.01, def: 1.08, unit: "" },
  { key: "--vita-type-base", label: "Body size", min: 0.75, max: 1.125, step: 0.0625, def: 0.8125, unit: "rem" },
  { key: "--vita-type-ratio", label: "Type scale ratio", min: 1.1, max: 1.333, step: 0.01, def: 1.2, unit: "" },
  { key: "--vita-motion-scale", label: "Motion speed", min: 0, max: 2, step: 0.25, def: 1, unit: "" },
] as const

/* Colour is chosen by recognition, not dialled in: the system's hues for the brand, a few tints for the greys.
   Named in Vita's voice (life and making), so a colour is something you can picture, not a hue number. */
const brandColors = [
  { value: "blue", label: "Tide", hue: 257.4, chroma: 0.218 },
  { value: "indigo", label: "Dusk", hue: 278.3, chroma: 0.191 },
  { value: "purple", label: "Iris", hue: 312.4, chroma: 0.213 },
  { value: "pink", label: "Petal", hue: 17.9, chroma: 0.238 },
  { value: "red", label: "Pulse", hue: 28.7, chroma: 0.232 },
  { value: "orange", label: "Ember", hue: 50.0, chroma: 0.175 },
  { value: "yellow", label: "Pollen", hue: 90.4, chroma: 0.177 },
  { value: "green", label: "Sprout", hue: 147.4, chroma: 0.194 },
  { value: "mint", label: "Dew", hue: 189.0, chroma: 0.13 },
  { value: "teal", label: "Lagoon", hue: 212.7, chroma: 0.111 },
  { value: "cyan", label: "Breeze", hue: 233.9, chroma: 0.133 },
  { value: "brown", label: "Clay", hue: 72.8, chroma: 0.064 },
  { value: "gray", label: "Charcoal", hue: 286.2, chroma: 0.02 },
]

/** Grey tints by name: which grey the interface is made of. */
const greyTints = [
  { value: "neutral", label: "Stone", hue: 286, chroma: 0 },
  { value: "cool", label: "Mist", hue: 250, chroma: 0.012 },
  { value: "warm", label: "Sand", hue: 70, chroma: 0.012 },
  { value: "sage", label: "Moss", hue: 150, chroma: 0.01 },
  { value: "lilac", label: "Haze", hue: 300, chroma: 0.012 },
]

/** The brand colour a hue is closest to, by name ("Tide"), for screen readers. */
const hueName = (deg: number) => brandColors.filter((c) => c.value !== "gray" && c.value !== "brown").reduce((a, b) => (Math.abs(((b.hue - deg + 540) % 360) - 180) < Math.abs(((a.hue - deg + 540) % 360) - 180) ? b : a)).label

// vita-allow raw-color: the dial previews brand colours the tokens don't hold yet
const swatch = (l: number, c: number, h: number) => `oklch(${l.toFixed(3)} ${c.toFixed(3)} ${h.toFixed(1)})`

/* Form follows function: every option shows what it does. */
const radii = [
  { v: 0, label: "Square" }, { v: 0.25, label: "Subtle" }, { v: 0.5, label: "Default" }, { v: 0.75, label: "Soft" }, { v: 1.25, label: "Round" },
]
const densities = [{ v: 0.9, label: "Compact" }, { v: 1.08, label: "Default" }, { v: 1.2, label: "Roomy" }]
/** Named by what people choose, not the pixels behind them (12, 13, 14, 16). */
const bodySizes = [{ v: 0.75, label: "Small" }, { v: 0.8125, label: "Medium" }, { v: 0.875, label: "Large" }, { v: 1, label: "Huge" }]
const ratios = [{ v: 1.125, label: "Subtle" }, { v: 1.2, label: "Default" }, { v: 1.25, label: "Bold" }, { v: 1.333, label: "Dramatic" }]
const speeds = [{ v: 0, label: "Off" }, { v: 0.5, label: "Quick" }, { v: 1, label: "Default" }, { v: 1.5, label: "Calm" }, { v: 2, label: "Slow" }]
/** The option nearest a knob's value. */
const nearest = (list: { v: number }[], x: number) => list.reduce((best, o, i) => (Math.abs(o.v - x) < Math.abs(list[best].v - x) ? i : best), 0)

/** Style presets hidden: they all resolve to the same look for now. Restore when presets are distinct.
const presets = [
  { value: "default", label: "Default", gist: "Vita as it ships: blue, gently rounded, Google Sans Flex." },
  { value: "square", label: "Tactical", gist: "Olive neutrals, red primary, mono uppercase: military-grade density." },
  { value: "soft", label: "Signal", gist: "Neutral greys, lime-green primary, IBM Plex Sans: clean and industrial." },
  { value: "mono", label: "Rams", gist: "Braun orange, warm neutrals, Inter: clean, generous, functional." },
] */
const sliders = [
  { key: "--vita-radius", name: "How round are corners?", list: radii },
  { key: "--vita-density", name: "How much room?", list: densities },
  { key: "--vita-type-ratio", name: "How big are headings?", list: ratios },
  { key: "--vita-motion-scale", name: "How quick are transitions?", list: speeds },
]

const fonts = [
  { value: "flex", label: "Google Sans Flex (default)", css: `"Google Sans Flex Variable", "Google Sans Flex", system-ui, sans-serif`, gist: "Vita's own face: modern, warm, made for screens." },
  { value: "system", label: "System UI", css: `system-ui, sans-serif`, gist: "The device's own face: native everywhere, nothing to load." },
  { value: "grotesk", label: "Grotesk", css: `"Helvetica Neue", Arial, sans-serif`, gist: "A classic grotesk: neutral, precise, timeless." },
  { value: "inter", label: "Inter", css: `"Inter Variable", "Inter", system-ui, sans-serif`, gist: "A workhorse sans-serif: crisp, versatile, made for interfaces." },
  { value: "plex", label: "IBM Plex Sans", css: `"IBM Plex Sans", system-ui, sans-serif`, gist: "IBM's open-source face: technical, clear, industrial." },
  { value: "serif", label: "Serif (editorial)", css: `"New York", "Iowan Old Style", Georgia, serif`, gist: "A reading serif: editorial and long-form." },
]

export function ThemePanel({ open, onOpenChange, weather, dark, onDarkChange }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  weather: ReturnType<typeof useWeatherTint>
  dark: boolean
  onDarkChange: (dark: boolean) => void
}) {
  const [values, setValues] = React.useState<Record<string, number>>(() => Object.fromEntries(knobs.map((k) => [k.key, k.def])))
  const [font, setFont] = React.useState("flex")
  const [preset, setPreset] = React.useState("default")

  React.useEffect(() => {
    const root = document.documentElement
    // Knobs apply at once (no per-element transitions across the whole page); the pickers show the change.
    withoutTransitions(() => {
      knobs.forEach((k) => root.style.setProperty(k.key, `${values[k.key]}${k.unit}`))
      root.style.setProperty("--vita-font-sans", fonts.find((f) => f.value === font)!.css)
      syncWarmth()
    })
  }, [values, font])

  // The frame in which a preset reads back its values: Undo cancels it, so a late read never overwrites the restore.
  const presetFrame = React.useRef(0)
  const applyPreset = (p: string) => {
    setPreset(p)
    setGrey("neutral")
    const root = document.documentElement
    swapAppearance(() => {
      knobs.forEach((k) => root.style.removeProperty(k.key))
      root.style.removeProperty("--vita-font-sans")
      if (p === "default") root.removeAttribute("data-vita-preset")
      else root.setAttribute("data-vita-preset", p)
    })
    cancelAnimationFrame(presetFrame.current)
    presetFrame.current = requestAnimationFrame(() => {
      const cs = getComputedStyle(root)
      setValues(Object.fromEntries(knobs.map((k) => [k.key, parseFloat(cs.getPropertyValue(k.key)) || k.def])))
      const f = cs.getPropertyValue("--vita-font-sans")
      setFont(f.includes("IBM Plex") ? "plex" : f.includes("Inter") ? "inter" : f.includes("Helvetica") ? "grotesk" : f.trim().startsWith("system-ui") ? "system" : f.includes("monospace") || f.includes("Code") ? "flex" : "flex")
    })
  }

  // Forgiveness: a reset acts at once and offers the way back, instead of asking first.
  const resetAll = () => {
    const before = { values, font, preset, grey }
    applyPreset("default")
    toast({
      title: "Theme reset",
      subtitle: "Back to Vita's defaults.",
      action: {
        label: "Undo",
        onClick: () => {
          // Put every choice back as it was: the preset, then each knob, the typeface and the grey.
          cancelAnimationFrame(presetFrame.current)
          const root = document.documentElement
          if (before.preset === "default") root.removeAttribute("data-vita-preset")
          else root.setAttribute("data-vita-preset", before.preset)
          setPreset(before.preset)
          setValues(before.values)
          setFont(before.font)
          setGrey(before.grey)
        },
      },
    })
  }

  const css = `:root {\n${knobs.map((k) => `  ${k.key}: ${values[k.key]}${k.unit};`).join("\n")}\n  --vita-font-sans: ${fonts.find((f) => f.value === font)!.css};\n}`

  // A labelled button says it itself: Copy code turns into "Copied" with a check, then back.
  const [copied, setCopied] = React.useState(false)
  const copy = () => {
    void navigator.clipboard?.writeText(css)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  // Which grey (a swatch). Stone, neutral, by default.
  const [grey, setGrey] = React.useState("neutral")
  const pickGrey = (g: string) => {
    setGrey(g)
    const c = greyTints.find((x) => x.value === g) ?? greyTints[0]
    setValues((s) => ({ ...s, "--vita-neutral-hue": c.hue, "--vita-neutral-chroma": c.chroma }))
  }

  // The brand colour as HSL: hue on the wheel, saturation and lightness on the outer ring's halves. Saturation is a
  // share of the most vivid colour at that hue and lightness, so it holds while either moves; the knobs keep chroma.
  const brandH = values["--vita-brand-hue"]
  const brandL = values["--vita-brand-lightness"]
  const brandC = values["--vita-brand-chroma"]
  // The saturation the dial last set, kept with the chroma it gave: read back from the chroma alone, it would drift
  // with rounding as the hue or lightness moves. Any other change to the chroma (a reset, an undo) reads it afresh.
  const [held, setHeld] = React.useState<{ c: number; s: number } | null>(null)
  const saturation = held?.c === brandC ? held.s : Math.min(brandC / maxChroma(brandL, brandH), 1)
  // Whether the low-contrast tooltip is open. It closes with the icon, even with the pointer resting where it was.
  const [tip, setTip] = React.useState(false)
  const setBrand = (next: { h?: number; s?: number; l?: number }) => {
    const h = Math.round((next.h ?? brandH) * 10) / 10
    const l = Math.round((next.l ?? brandL) * 1000) / 1000
    const s = next.s ?? saturation
    const c = Math.round(s * maxChroma(l, h) * 10000) / 10000
    const reads = brandContrast(l, c, h)
    if (reads.page >= 30) setTip(false)
    setHeld({ c, s })
    setValues((v) => ({ ...v, "--vita-brand-hue": h, "--vita-brand-lightness": l, "--vita-brand-chroma": c }))
  }
  const span = LIGHTNESS.max - LIGHTNESS.min
  // Each half shows what it would pick: grey to vivid at this lightness, dark to light at this saturation.
  const vividness = [0, 0.5, 1].map((s) => swatch(brandL, s * maxChroma(brandL, brandH), brandH))
  const lightness = Array.from({ length: 8 }, (_, i) => LIGHTNESS.min + (i / 7) * span).map((l) => swatch(l, saturation * maxChroma(l, brandH), brandH))

  // Labels on the brand stay white while they read and turn black past that, so they always read. What can still fail
  // is a light brand on the light page, where icons, borders and fills sit: under APCA Lc 30, the gap shows the icon.
  // Rounded down, so 29.7 never reads as a passing 30. Dark mode lifts a dark brand until it shows on black.
  const page = brandContrast(brandL, brandC, brandH).page
  const faint = page < 30
  const warning = faint ? `Low contrast with the page in light mode: APCA Lc ${Math.floor(page)}, under 30` : null
  const flagged = faint ? ", low contrast" : ""
  const percent = (v: number) => `${Math.round(v * 100)}%${flagged}`

  return (
    // The reset lives in the panel's footer, so it stays in reach however far the knobs scroll.
    <RightPanel open={open} onOpenChange={onOpenChange} title="Theme" size="md" footer={
      <>
        {/* Psychology: isolation and peak-end. Copying the theme is why people came, so it is the one primary, at the
            end of the bar; resetting throws their choices away, so it is secondary and forgiving (Undo, not a confirm). */}
        <Button variant="secondary" onClick={resetAll}>Reset to defaults</Button>
        <Button status={copied ? "success" : "idle"} feedback={{ success: "Copied" }} onClick={copy}>Copy code</Button>
      </>
    }>
    <Stack gap="md">
      {/* The theme at a glance, and in one hand: the middle switches light and dark, and the brand colour is HSL,
          the hue on the wheel, saturation on the left half of the outer ring and lightness on the right. */}
      <Stack gap="xs" align="center">
        <MiniColor
          size="lg"
          label="Theme"
          hue={brandH / 360}
          center={<SwapIcon as={dark ? Moon : Sun} />}
          onPress={() => onDarkChange(!dark)}
          pressLabel="Dark theme"
          pressed={dark}
          hueLabel="Brand colour"
          describe={{ hue: (h) => hueName(h * 360) }}
          onHueChange={(h) => setBrand({ h: h * 360 })}
          split={{
            left: { label: "Saturation", value: saturation, stops: vividness, describe: percent, onChange: (s) => setBrand({ s }) },
            // Read as the colour's own lightness (53%), not the knob's place on the arc.
            right: { label: "Lightness", value: (brandL - LIGHTNESS.min) / span, stops: lightness, describe: (v) => percent(LIGHTNESS.min + v * span), onChange: (v) => setBrand({ l: LIGHTNESS.min + v * span }) },
          }}
          flag={
            // Icon only, and only while it fails; it fades in and out with the choice.
            <Tooltip content={warning ?? "Low contrast"} open={tip && !!warning} onOpenChange={setTip}>
              <span
                role="img"
                aria-label="Low contrast"
                aria-hidden={faint ? undefined : true}
                tabIndex={faint ? 0 : -1}
                className={cn("flex size-full items-center justify-center rounded-full text-warning-foreground focus-ring duration-moderate-02 ease-productive", !faint && "pointer-events-none scale-50 opacity-0")}
              >
                <Icon as={AccessibilityColorFilled} className="size-full" />
              </span>
            </Tooltip>
          }
        />
        <Text variant="caption" tone="muted" className="text-center">Middle: light or dark. Ring: brand hue. Left arc: saturation. Right arc: lightness.</Text>
      </Stack>
      {/* Whether the screen follows the weather: a toggle, centred under the dial. */}
      <Stack gap="2xs" align="center">
        <MiniGlow
          label={weather.mode === "dynamic" ? `The screen follows the weather${weather.celsius === null ? "" : `, ${Math.round(weather.celsius)} degrees outside`}` : "The screen doesn't follow the weather"}
          icon={PartlyCloudy}
          tone={weather.mode !== "dynamic" ? "neutral" : weather.tint === "cold" ? "info" : weather.tint === "warm" ? "warning" : "success"}
          display={weather.mode === "dynamic" && weather.celsius !== null ? `${Math.round(weather.celsius)}°` : "–"}
          caption={weather.mode === "dynamic" ? "Live" : "Off"}
          pressed={weather.mode === "dynamic"}
          onPress={() => weather.setMode(weather.mode === "dynamic" ? "none" : "dynamic")}
        />
        {/* What the toggle does, not its name: the tile already shows the weather. */}
        <Text variant="caption" tone="muted" className="max-w-64 text-center">
          {/* What the current state means for the screen, in the weather's terms. */}
          {weather.mode === "dynamic" ? "The screen looks like the day outside: crisp and cool when it's cold, soft and golden when it's warm." : "The screen looks the same whatever the weather."}
        </Text>
      </Stack>
      <SwatchPicker
        label="Which grey?"
        size="sm"
        // vita-allow raw-color: the theme editor previews a grey tint the tokens don't have yet, approved by @jacopo
        items={greyTints.map((c) => ({ value: c.value, label: c.label, color: `oklch(0.62 ${c.chroma * 4} ${c.hue})` }))}
        value={grey}
        onValueChange={pickGrey}
      />
      <Separator />
      {/* Choices by name. */}
      {/* Style presets hidden: they all resolve to the same look for now. Restore when presets are distinct. */}
      <Dropdown label="Typeface" items={fonts.map(({ value, label }) => ({ value, label }))} value={font} onValueChange={setFont} helperText={fonts.find((f) => f.value === font)?.gist} />
      <Separator />
      {/* Every knob is a few named choices, so every knob is a button group: the chosen one is primary. */}
      {[...sliders.slice(0, 2), { key: "--vita-type-base", name: "How big is the text?", list: bodySizes }, ...sliders.slice(2)].map((s) => (
        <Stack key={s.key} gap="xs">
          <Label>{s.name}</Label>
          <Group aria-label={s.name} fill>
            {s.list.map((o, n) => {
              const on = n === nearest(s.list, values[s.key])
              return (
                <Button key={o.label} size="sm" variant={on ? "primary" : "secondary"} aria-pressed={on} onClick={() => setValues((v) => ({ ...v, [s.key]: o.v }))}>
                  {o.label}
                </Button>
              )
            })}
          </Group>
        </Stack>
      ))}
    </Stack>
    </RightPanel>
  )
}
