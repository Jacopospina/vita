import * as React from "react"
import {
  Add, Calendar, Chat, Checkmark, CheckmarkFilled, Close, Document, Download, Edit, Email, ErrorFilled, Filter, Folder, Home,
  Information, InformationFilled, Link as LinkGlyph, Moon, Notification, Search, Send, Settings, Star, Sun, Time, TrashCan, Upload,
  User, WarningAlt, WarningAltFilled, type IconType,
} from "@/registry/icons"
import { Shell, ShellMain, Header, HeaderNavItem, HeaderGlobalAction, LeftPanel, SideNavItem } from "@/registry/ui/ui-shell"
import { TooltipProvider } from "@/registry/ui/tooltip"
import { InlineNotification, Toaster } from "@/registry/ui/notification"
import { SelectionHighlight } from "@/registry/ui/selection-highlight"
import { Column, Container, Grid, Inline, Stack } from "@/registry/ui/layout"
import { Text } from "@/registry/ui/text"
import { Tag } from "@/registry/ui/tag"
import { Button } from "@/registry/ui/button"
import { Icon } from "@/registry/ui/icon"
import { Tile } from "@/registry/ui/tile"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs"
import { swapAppearance } from "@/registry/lib/appearance"
import { cn } from "@/registry/lib/utils"
import { VitaMark } from "@/brand/vita-mark"
import { demos } from "@/playground/demos"
import { AgentsExample, CardsExample, ConversationsExample, RunsExample, SettingsExample, SignInExample } from "@/showcase/examples"
import { contrast, firstFamily, hasFont, hex, knob, ms, paint, px, typeOf, useThemeVersion } from "./measure"

/*
 * The specimen: the whole system on one page, so a theme is judged by everything it touches. It reads only
 * src/styles/theme.css (never a panel's overrides), so what you see here is what ships.
 */

const sections = [
  { id: "colour", title: "Colour" },
  { id: "type", title: "Type" },
  { id: "space", title: "Space" },
  { id: "depth", title: "Depth" },
  { id: "motion", title: "Motion" },
  { id: "icons", title: "Icons" },
  { id: "components", title: "Components" },
  { id: "in-use", title: "In use" },
] as const
type SectionId = (typeof sections)[number]["id"]

const THEME_KEY = "vita.specimen.theme"

export function Specimen() {
  const [dark, setDark] = React.useState(() => document.documentElement.classList.contains("dark"))
  const active = useActiveSection()
  React.useEffect(() => {
    swapAppearance(() => document.documentElement.classList.toggle("dark", dark))
  }, [dark])
  const toggleDark = () => {
    setDark(!dark)
    try {
      localStorage.setItem(THEME_KEY, dark ? "light" : "dark")
    } catch {
      /* storage is off: the choice lasts this visit */
    }
  }

  return (
    <TooltipProvider>
      <Shell>
        <Header
          prefix="Vita"
          productName="Specimen"
          logo={<VitaMark size={24} className="-m-0.5" />}
          href="#top"
          actions={<HeaderGlobalAction icon={dark ? Sun : Moon} label={dark ? "Light theme" : "Dark theme"} onClick={toggleDark} />}
        >
          {sections.map((s) => <HeaderNavItem key={s.id} href={`#${s.id}`} active={active === s.id}>{s.title}</HeaderNavItem>)}
        </Header>
        <LeftPanel mobileOnly label="Sections">
          {sections.map((s) => <SideNavItem key={s.id} href={`#${s.id}`} active={active === s.id}>{s.title}</SideNavItem>)}
        </LeftPanel>
        <ShellMain className="motion-safe:scroll-smooth">
          <Container className="pt-8 pb-24">
            <div className="stagger flex flex-col gap-24">
              <Stack id="top" gap="sm" className="max-w-3xl scroll-mt-20">
                <Text variant="display" as="h1">Your theme, in everything</Text>
                <Text variant="body-lg" tone="muted">
                  Every token and component, drawn live from <span className="font-mono">src/styles/theme.css</span>. Save the file and this page follows.
                </Text>
              </Stack>
              <Section id="colour" index={1} knobs={["--vita-brand-hue", "--vita-brand-chroma", "--vita-neutral-hue", "--vita-neutral-chroma", "--vita-warmth", "--vita-hue-success", "--vita-hue-warning", "--vita-hue-error", "--vita-hue-info"]}>
                <Colour />
              </Section>
              <Section id="type" index={2} knobs={["--vita-font-sans", "--vita-font-display", "--vita-font-mono", "--vita-font-numeric", "--vita-type-base", "--vita-type-ratio"]}>
                <Type />
              </Section>
              <Section id="space" index={3} knobs={["--vita-radius", "--vita-density"]}>
                <Space />
              </Section>
              <Section id="depth" index={4}>
                <Depth />
              </Section>
              <Section id="motion" index={5} knobs={["--vita-motion-scale"]}>
                <Motion />
              </Section>
              <Section id="icons" index={6}>
                <Icons />
              </Section>
              <Section id="components" index={7}>
                <Components />
              </Section>
              <Section id="in-use" index={8}>
                <InUse />
              </Section>
            </div>
          </Container>
        </ShellMain>
      </Shell>
      <Toaster />
      <SelectionHighlight />
    </TooltipProvider>
  )
}

/** The section the reader is in: the one crossing a band a quarter of the way down the window. */
function useActiveSection() {
  const [active, setActive] = React.useState("")
  React.useEffect(() => {
    const ids = ["top", ...sections.map((s) => s.id)]
    const seen = new Set<string>()
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)))
        const first = ids.find((id) => seen.has(id))
        // Between two sections nothing crosses the band: the last one stays lit instead of flickering off.
        if (first !== undefined) setActive(first === "top" ? "" : first)
      },
      { root: document.getElementById("main-content"), rootMargin: "-25% 0px -65% 0px" },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])
  return active
}

function Section({ id, index, knobs, children }: { id: SectionId; index: number; knobs?: string[]; children: React.ReactNode }) {
  const title = sections.find((s) => s.id === id)?.title
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-20 flex-col gap-8">
      <Stack gap="sm">
        <Inline gap="md" align="baseline">
          <Text variant="large-title" as="span" tone="muted" aria-hidden>{String(index).padStart(2, "0")}</Text>
          <Text variant="large-title" as="h2" id={`${id}-title`}>{title}</Text>
        </Inline>
        {knobs && <Knobs names={knobs} />}
      </Stack>
      {children}
    </section>
  )
}

/** The theme.css knobs a section answers to, with the values in effect: the names are the ones to edit. */
function Knobs({ names }: { names: string[] }) {
  useThemeVersion()
  return (
    <Inline gap="lg" wrap>
      {names.map((n) => (
        <Text key={n} variant="caption" as="span" className="font-mono">
          <span className="text-muted-foreground">{n}</span> {n.startsWith("--vita-font") ? firstFamily(knob(n)) : knob(n)}
        </Text>
      ))}
    </Inline>
  )
}

/** A demo that throws shows why, instead of taking the whole page down. */
class Boundary extends React.Component<{ children: React.ReactNode }, { error?: Error }> {
  state: { error?: Error } = {}
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  render() {
    if (this.state.error) return <InlineNotification kind="error" title="Couldn't show this demo" subtitle={this.state.error.message} />
    return this.props.children
  }
}

const round = (n: number) => Math.round(n * 10) / 10

/* ---------------- 01 Colour ---------------- */

interface Cell {
  token: string
  /** The cell's class when the token is a surface. Without one, the cell is the page and `sample` shows the token. */
  surface?: string
  /** The class of what's drawn in the token's pairing ("Aa"). */
  ink: string
  /** The token that ink is, when its contrast is read. */
  inkToken?: string
  sample?: React.ReactNode
  /** Contrast is shown when set, and flagged below it. */
  min?: number
}

const fill = (token: string, surface: string, ink: [string, string] = ["foreground", "text-foreground"], min?: number): Cell => ({ token, surface, inkToken: ink[0], ink: ink[1], min })
const text = (token: string, ink: string, min = 0): Cell => ({ token, ink, inkToken: token, min })
const shown = (token: string, sample: React.ReactNode): Cell => ({ token, ink: "text-foreground", sample })
const line = (cls: string) => <span className={cn("block h-8 w-full rounded-md border-2", cls)} />
const dot = (cls: string) => <span className={cn("block size-8 rounded-full", cls)} />
const onPrimary: [string, string] = ["primary-foreground", "text-primary-foreground"]

/* Each family is one block: swatches that belong together touch. */
const families: { title: string; cols: string; cells: Cell[] }[] = [
  {
    title: "Brand",
    cols: "grid-cols-2 md:grid-cols-6",
    cells: [
      fill("primary", "bg-primary", onPrimary, 4.5),
      fill("primary-hover", "bg-primary-hover", onPrimary, 4.5),
      fill("primary-active", "bg-primary-active", onPrimary, 4.5),
      fill("primary-subtle", "bg-primary-subtle", ["primary-subtle-foreground", "text-primary-subtle-foreground"], 4.5),
      fill("secondary", "bg-secondary", ["secondary-foreground", "text-secondary-foreground"], 4.5),
      text("link", "text-link", 4.5),
    ],
  },
  {
    title: "Surfaces",
    cols: "grid-cols-2 md:grid-cols-4 xl:grid-cols-8",
    cells: [
      fill("background", "bg-background"),
      fill("layer-1", "bg-layer-1"),
      fill("layer-2", "bg-layer-2"),
      fill("layer-3", "bg-layer-3"),
      fill("raised", "bg-raised"),
      fill("elevated", "bg-elevated"),
      fill("field", "bg-field"),
      fill("inverse", "bg-inverse", ["inverse-foreground", "text-inverse-foreground"]),
    ],
  },
  {
    title: "Text",
    cols: "grid-cols-2 md:grid-cols-5",
    cells: [
      text("foreground", "text-foreground", 4.5),
      text("muted-foreground", "text-muted-foreground", 4.5),
      text("helper", "text-helper", 4.5),
      text("placeholder", "text-placeholder"),
      text("disabled-foreground", "text-disabled-foreground"),
    ],
  },
  {
    title: "Lines",
    cols: "grid-cols-2 md:grid-cols-5",
    cells: [
      shown("border-subtle", line("border-border-subtle")),
      shown("border", line("border-border")),
      shown("border-field", line("border-border-field")),
      shown("border-strong", line("border-border-strong")),
      shown("divider", line("border-divider")),
    ],
  },
  {
    title: "Status",
    cols: "grid-cols-2 md:grid-cols-4",
    cells: [
      shown("success", <Icon as={CheckmarkFilled} size="lg" className="text-success" />),
      shown("warning", <Icon as={WarningAltFilled} size="lg" className="text-warning" />),
      shown("error", <Icon as={ErrorFilled} size="lg" className="text-error" />),
      shown("info", <Icon as={InformationFilled} size="lg" className="text-info" />),
      fill("success-subtle", "bg-success-subtle", ["success-foreground", "text-success-foreground"], 4.5),
      fill("warning-subtle", "bg-warning-subtle", ["warning-foreground", "text-warning-foreground"], 4.5),
      fill("error-subtle", "bg-error-subtle", ["error-foreground", "text-error-foreground"], 4.5),
      fill("info-subtle", "bg-info-subtle", ["info-foreground", "text-info-foreground"], 4.5),
    ],
  },
  {
    title: "AI",
    cols: "grid-cols-2 md:grid-cols-5",
    cells: [
      shown("ai-foam", dot("bg-ai-foam")),
      shown("ai-shallow", dot("bg-ai-shallow")),
      shown("ai-water", dot("bg-ai-water")),
      shown("ai-deep", dot("bg-ai-deep")),
      text("ai-foreground", "text-ai-foreground", 4.5),
    ],
  },
]

function Colour() {
  return (
    <Stack gap="2xl">
      {families.map((f) => (
        <Stack key={f.title} gap="sm">
          <Text variant="headline" as="h3">{f.title}</Text>
          <div className={cn("grid overflow-hidden rounded-lg border border-border-subtle", f.cols)}>
            {f.cells.map((c) => <Swatch key={c.token} cell={c} />)}
          </div>
        </Stack>
      ))}
    </Stack>
  )
}

/** One token: how it looks, its name, its colour on screen and, where text sits on it, the contrast. */
function Swatch({ cell }: { cell: Cell }) {
  useThemeVersion()
  const colour = paint("background", cell.token)
  const ratio = cell.min === undefined || !cell.inkToken
    ? null
    : cell.surface
      ? contrast(paint("background", cell.token, cell.inkToken), colour)
      : contrast(colour, paint("background"))
  const low = ratio !== null && ratio < (cell.min ?? 0)
  const caption = cell.surface ? cell.ink : "text-muted-foreground"
  return (
    <div className={cn("flex min-h-28 flex-col justify-between gap-4 p-3", cell.surface ?? "bg-background")}>
      <Inline justify="between" align="start" gap="xs">
        {cell.sample ?? <span className={cn("text-title-2", cell.ink)}>Aa</span>}
        {low && <Tag size="sm" tone="warning" icon={WarningAltFilled}>Below AA</Tag>}
      </Inline>
      <Stack gap="none">
        <Text variant="caption" tone="inherit" weight="medium" className={cn("font-mono", caption)}>{cell.token}</Text>
        <Text variant="caption" tone="inherit" className={cn("font-mono", caption)}>
          {hex(colour)}
          {ratio !== null && ` · ${ratio.toFixed(1)}:1`}
        </Text>
      </Stack>
    </div>
  )
}

/* ---------------- 02 Type ---------------- */

const faces = [
  { knob: "--vita-font-sans", cls: "font-sans", role: "Interface" },
  { knob: "--vita-font-display", cls: "font-display", role: "Display" },
  { knob: "--vita-font-mono", cls: "font-mono", role: "Code" },
  { knob: "--vita-font-numeric", cls: "font-numeric", role: "Numbers" },
]

const roles = [
  { variant: "display", name: "Display", cls: "text-display font-display", sample: "Give your ideas a body" },
  { variant: "large-title", name: "Large title", cls: "text-large-title font-display", sample: "Agents at work" },
  { variant: "title-1", name: "Title 1", cls: "text-title-1", sample: "Support triage" },
  { variant: "title-2", name: "Title 2", cls: "text-title-2", sample: "Knowledge sources" },
  { variant: "title-3", name: "Title 3", cls: "text-title-3", sample: "Refund assistant" },
  { variant: "headline", name: "Headline", cls: "text-headline", sample: "Waiting for your approval" },
  { variant: "body-lg", name: "Body large", cls: "text-body-lg", sample: "Agents answer only from the sources you connect." },
  { variant: "body", name: "Body", cls: "text-body", sample: "Your refund was approved today and reaches your card in 3 to 5 days." },
  { variant: "footnote", name: "Footnote", cls: "text-footnote", sample: "Updated 2 minutes ago" },
  { variant: "caption", name: "Caption", cls: "text-caption", sample: "Drafted by Theo, high confidence" },
] as const

function Type() {
  useThemeVersion()
  // One card per typeface, listing every role it plays: a face the theme uses twice shows once.
  const used = faces.map((f) => ({ ...f, family: firstFamily(knob(f.knob)) }))
  const unique = [...new Set(used.map((f) => f.family))].map((family) => {
    const uses = used.filter((f) => f.family === family)
    return { family, cls: uses[0].cls, roles: uses.map((u) => u.role), found: hasFont(family) }
  })
  return (
    <Stack gap="2xl">
      <Stack gap="sm">
        <Text variant="headline" as="h3">Typefaces</Text>
        <Grid gutter="wide">
          {unique.map((f) => (
            <Column key={f.family} sm={4} md={8} lg={8}>
              <Tile className="h-full gap-5 p-5">
                <Inline justify="between" align="start">
                  <span className={cn("text-display", f.cls)}>Aa</span>
                  {!f.found && <Tag tone="warning" icon={WarningAltFilled}>Not found, a fallback shows</Tag>}
                </Inline>
                <Stack gap="2xs">
                  <Text variant="title-3">{f.family}</Text>
                  <Text variant="footnote" tone="muted">{f.roles.join(" · ")}</Text>
                </Stack>
                <Stack gap="none" className={cn("text-body-lg", f.cls)}>
                  <span>ABCDEFGHIJKLMNOPQRSTUVWXYZ</span>
                  <span>abcdefghijklmnopqrstuvwxyz</span>
                  <span>0123456789 €$%&amp;@?!</span>
                </Stack>
              </Tile>
            </Column>
          ))}
        </Grid>
      </Stack>
      <Stack gap="sm">
        <Text variant="headline" as="h3">Scale</Text>
        <Stack gap="none">
          {roles.map((r) => {
            const t = typeOf(r.cls)
            return (
              <div key={r.variant} className="grid grid-cols-1 items-baseline gap-2 border-b border-border-subtle py-4 md:grid-cols-12">
                <Stack gap="none" className="md:col-span-3">
                  <Text variant="footnote" weight="medium">{r.name}</Text>
                  <Text variant="caption" tone="muted" className="font-mono">
                    {round(t.size)}/{Number.isNaN(t.leading) ? "normal" : round(t.leading)} px · {t.weight}
                  </Text>
                </Stack>
                <Text variant={r.variant} className="md:col-span-9" truncate>{r.sample}</Text>
              </div>
            )
          })}
        </Stack>
      </Stack>
    </Stack>
  )
}

/* ---------------- 03 Space ---------------- */

const radii = [
  { name: "sm", cls: "rounded-sm", token: "--vita-radius-sm" },
  { name: "md", cls: "rounded-md", token: "--vita-radius-md" },
  { name: "lg", cls: "rounded-lg", token: "--vita-radius-lg" },
  { name: "xl", cls: "rounded-xl", token: "--vita-radius-xl" },
  { name: "pill", cls: "rounded-pill", token: null },
]

const heights = [
  { name: "control-xs", cls: "h-control-xs", token: "--vita-control-xs" },
  { name: "control-sm", cls: "h-control-sm", token: "--vita-control-sm" },
  { name: "control-md", cls: "h-control-md", token: "--vita-control-md" },
  { name: "control-lg", cls: "h-control-lg", token: "--vita-control-lg" },
  { name: "control-xl", cls: "h-control-xl", token: "--vita-control-xl" },
  { name: "field-sm", cls: "h-field-sm", token: "--vita-field-sm" },
  { name: "field-md", cls: "h-field-md", token: "--vita-field-md" },
  { name: "field-lg", cls: "h-field-lg", token: "--vita-field-lg" },
]

/** The allowed steps (the audit rejects every other), with their Stack gap names where they have one. */
const steps = [
  ["0.5", "3xs", "w-0.5"], ["1", "2xs", "w-1"], ["1.5", "xs", "w-1.5"], ["2", "sm", "w-2"], ["2.5", "", "w-2.5"], ["3", "md", "w-3"],
  ["4", "lg", "w-4"], ["5", "xl", "w-5"], ["6", "", "w-6"], ["8", "2xl", "w-8"], ["10", "", "w-10"], ["12", "3xl", "w-12"],
  ["16", "", "w-16"], ["20", "", "w-20"], ["24", "", "w-24"], ["40", "", "w-40"],
] as const

function Space() {
  useThemeVersion()
  return (
    <Stack gap="2xl">
      <Stack gap="sm">
        <Text variant="headline" as="h3">Corners</Text>
        <Inline gap="xl" wrap align="end">
          {radii.map((r) => (
            <Stack key={r.name} gap="xs">
              <span className={cn("block h-16 w-24 border-2 border-primary bg-primary-subtle", r.cls)} />
              <Text variant="caption" className="font-mono">
                {r.name} <span className="text-muted-foreground">{r.token ? `${round(px(`var(${r.token})`))}px` : "round ends"}</span>
              </Text>
            </Stack>
          ))}
        </Inline>
      </Stack>
      <Stack gap="sm">
        <Text variant="headline" as="h3">Control heights</Text>
        <Inline gap="lg" wrap align="end">
          {heights.map((h) => (
            <Stack key={h.name} gap="xs" align="center">
              <span className={cn("block w-12 rounded-sm bg-primary-subtle", h.cls)} />
              <Text variant="caption" className="font-mono">{h.name}</Text>
              <Text variant="caption" tone="muted" className="font-mono">{round(px(`var(${h.token})`))}px</Text>
            </Stack>
          ))}
        </Inline>
      </Stack>
      <Stack gap="sm">
        <Text variant="headline" as="h3">Spacing</Text>
        <Stack gap="xs">
          {steps.map(([step, name, width]) => (
            <div key={step} className="grid grid-cols-12 items-center gap-4">
              <Text variant="caption" className="col-span-3 font-mono md:col-span-2">
                {step}
                {name && <span className="text-muted-foreground"> · {name}</span>}
              </Text>
              <Text variant="caption" tone="muted" className="col-span-2 font-mono md:col-span-1">{round(px(`calc(var(--spacing) * ${step})`))}px</Text>
              <span className={cn("col-span-7 block h-3 rounded-sm bg-primary md:col-span-9", width)} />
            </div>
          ))}
        </Stack>
      </Stack>
    </Stack>
  )
}

/* ---------------- 04 Depth ---------------- */

function Depth() {
  const material = demos["foundations/material"]?.[0]
  return (
    <Stack gap="2xl">
      <Stack gap="sm">
        <Text variant="headline" as="h3">Elevation</Text>
        <Inline gap="xl" wrap>
          {(["shadow-raised", "shadow-floating", "shadow-overlay"] as const).map((s) => (
            <div key={s} className={cn("flex h-32 w-48 items-end scope-lg bg-raised p-4", s)}>
              <Text variant="caption" className="font-mono">{s}</Text>
            </div>
          ))}
        </Inline>
      </Stack>
      {material && (
        <Stack gap="sm">
          <Text variant="headline" as="h3">Material</Text>
          <Boundary>{material.render()}</Boundary>
        </Stack>
      )}
    </Stack>
  )
}

/* ---------------- 05 Motion ---------------- */

const durations = [
  ["fast-01", "duration-fast-01"], ["fast-02", "duration-fast-02"], ["moderate-01", "duration-moderate-01"],
  ["moderate-02", "duration-moderate-02"], ["slow-01", "duration-slow-01"], ["slow-02", "duration-slow-02"],
] as const
const easings = [
  ["productive", "ease-productive"], ["productive-enter", "ease-productive-enter"], ["productive-exit", "ease-productive-exit"],
  ["expressive", "ease-expressive"], ["expressive-enter", "ease-expressive-enter"], ["spring", "ease-spring"],
] as const

function Motion() {
  useThemeVersion()
  const [on, setOn] = React.useState(false)
  const character = demos["foundations/motion"]?.[0]
  const lane = (label: string, cls: string) => (
    <div key={label} className="relative h-10 overflow-hidden rounded-md bg-layer-1">
      <span className={cn("absolute top-2 left-2 block size-6 rounded-sm bg-primary", cls, on && "translate-x-40")} />
      <Text variant="caption" tone="muted" className="absolute top-3 right-3 font-mono">{label}</Text>
    </div>
  )
  return (
    <Stack gap="2xl">
      <Stack gap="md">
        <Inline><Button onClick={() => setOn((o) => !o)}>Play motion</Button></Inline>
        <Grid gutter="wide">
          <Column sm={4} md={4} lg={8}>
            <Stack gap="sm">
              <Text variant="headline" as="h3">Durations</Text>
              {durations.map(([name, cls]) => lane(`${name} · ${Math.round(ms(`var(--vita-duration-${name})`))}ms`, cn(cls, "ease-productive")))}
            </Stack>
          </Column>
          <Column sm={4} md={4} lg={8}>
            <Stack gap="sm">
              <Text variant="headline" as="h3">Easing</Text>
              {easings.map(([name, cls]) => lane(name, cn(cls, "duration-moderate-02")))}
            </Stack>
          </Column>
        </Grid>
      </Stack>
      {character && (
        <Stack gap="sm">
          <Text variant="headline" as="h3">{character.title}</Text>
          <Boundary>{character.render()}</Boundary>
        </Stack>
      )}
    </Stack>
  )
}

/* ---------------- 06 Icons ---------------- */

const glyphs: [string, IconType][] = [
  ["Add", Add], ["Edit", Edit], ["TrashCan", TrashCan], ["Search", Search], ["Filter", Filter], ["Settings", Settings],
  ["User", User], ["Notification", Notification], ["Calendar", Calendar], ["Time", Time], ["Document", Document], ["Folder", Folder],
  ["Chat", Chat], ["Email", Email], ["Send", Send], ["Download", Download], ["Upload", Upload], ["Link", LinkGlyph],
  ["Star", Star], ["Home", Home], ["Checkmark", Checkmark], ["Close", Close], ["Information", Information], ["WarningAlt", WarningAlt],
]

function Icons() {
  const pictograms = demos["foundations/pictograms"]?.[0]
  return (
    <Stack gap="2xl">
      <div className="grid grid-cols-4 gap-y-6 rounded-lg border border-border-subtle py-6 sm:grid-cols-6 lg:grid-cols-12">
        {glyphs.map(([name, glyph]) => (
          <Stack key={name} gap="xs" align="center">
            <Icon as={glyph} size="lg" />
            <Text variant="caption" tone="muted">{name}</Text>
          </Stack>
        ))}
      </div>
      {pictograms && (
        <Stack gap="sm">
          <Text variant="headline" as="h3">Pictograms</Text>
          <Boundary>{pictograms.render()}</Boundary>
        </Stack>
      )}
    </Stack>
  )
}

/* ---------------- 07 Components ---------------- */

/** A component and the docs demos that show it best (by title; the first demo when none is named). */
interface Exhibit {
  slug: string
  name: string
  picks?: string[]
  wide?: boolean
}

const kit: { title: string; items: Exhibit[] }[] = [
  {
    title: "Actions",
    items: [
      { slug: "button", name: "Button", picks: ["Hierarchy", "Danger", "With icon, icon-only, loading, disabled"] },
      { slug: "menu-buttons", name: "Menu buttons" },
      { slug: "content-switcher", name: "Content switcher" },
      { slug: "link", name: "Link" },
    ],
  },
  {
    title: "Inputs",
    items: [
      { slug: "text-input", name: "Text input", picks: ["States"] },
      { slug: "dropdown", name: "Dropdown", picks: ["Dropdown · Combobox · Multiselect"] },
      { slug: "date-picker", name: "Date picker", picks: ["Simple · Single · Range"] },
      { slug: "number-input", name: "Number input" },
      { slug: "search", name: "Search" },
      { slug: "slider", name: "Slider" },
      { slug: "checkbox", name: "Checkbox" },
      { slug: "radio-button", name: "Radio button" },
      { slug: "toggle", name: "Toggle" },
    ],
  },
  {
    title: "Feedback",
    items: [
      { slug: "tag", name: "Tag" },
      { slug: "notification", name: "Notification", picks: ["Inline, four kinds", "Callout"] },
      { slug: "progress-bar", name: "Progress bar" },
      { slug: "progress-indicator", name: "Progress indicator" },
      { slug: "inline-loading", name: "Inline loading" },
      { slug: "thinking", name: "Thinking", picks: ["Sofia's states"] },
    ],
  },
  {
    title: "Data",
    items: [
      { slug: "kpi", name: "KPI", picks: ["A group of KPIs"], wide: true },
      { slug: "data-table", name: "Data table", picks: ["Full data table"], wide: true },
      { slug: "structured-list", name: "Structured list", picks: ["Read-only"] },
      { slug: "contained-list", name: "Contained list" },
    ],
  },
  {
    title: "Navigation",
    items: [
      { slug: "tabs", name: "Tabs", picks: ["Pill (default), line & contained"] },
      { slug: "accordion", name: "Accordion" },
      { slug: "breadcrumb", name: "Breadcrumb" },
      { slug: "pagination", name: "Pagination", picks: ["Pagination"] },
    ],
  },
  {
    title: "Surfaces",
    items: [
      { slug: "tile", name: "Tile" },
      { slug: "modal", name: "Modal" },
      { slug: "tooltip", name: "Tooltip" },
      { slug: "avatar", name: "Avatar", picks: ["Three sizes"] },
    ],
  },
  {
    title: "AI",
    items: [
      { slug: "ai-label", name: "AI label" },
      { slug: "chat-bubble", name: "Chat bubble", picks: ["A conversation"] },
    ],
  },
]

function Components() {
  return (
    <Stack gap="3xl">
      {kit.map((group) => (
        <Stack key={group.title} gap="md">
          <Text variant="title-3" as="h3">{group.title}</Text>
          <Grid gutter="wide">
            {group.items.map((item) => <ExhibitCard key={item.slug} {...item} />)}
          </Grid>
        </Stack>
      ))}
    </Stack>
  )
}

function ExhibitCard({ slug, name, picks, wide }: Exhibit) {
  const all = demos[`components/${slug}`] ?? []
  const chosen = picks ? all.filter((d) => picks.includes(d.title)) : all.slice(0, 1)
  return (
    <Column sm={4} md={8} lg={wide ? 16 : 8}>
      <div className="flex h-full flex-col gap-4 rounded-lg border border-border-subtle p-5">
        <Text variant="headline" as="h4">{name}</Text>
        {chosen.map((d) => (
          <Stack key={d.title} gap="xs">
            {chosen.length > 1 && <Text variant="caption" tone="muted">{d.title}</Text>}
            <Boundary>{d.render()}</Boundary>
          </Stack>
        ))}
      </div>
    </Column>
  )
}

/* ---------------- 08 In use ---------------- */

const screens = [
  { value: "cards", label: "Cards", render: () => <CardsExample /> },
  { value: "agents", label: "Agents", render: () => <AgentsExample /> },
  { value: "runs", label: "Runs", render: () => <RunsExample /> },
  { value: "conversations", label: "Conversations", render: () => <ConversationsExample /> },
  { value: "settings", label: "Settings", render: () => <SettingsExample /> },
  { value: "log-in", label: "Log in", render: () => <SignInExample /> },
]

function InUse() {
  return (
    <Tabs defaultValue="cards">
      <Stack gap="md">
        <TabsList>
          {screens.map((s) => <TabsTrigger key={s.value} value={s.value}>{s.label}</TabsTrigger>)}
        </TabsList>
        <Tile className="border border-border-subtle bg-background p-4 md:p-6">
          {screens.map((s) => (
            <TabsContent key={s.value} value={s.value} className="pt-0">
              <Boundary>{s.render()}</Boundary>
            </TabsContent>
          ))}
        </Tile>
      </Stack>
    </Tabs>
  )
}
