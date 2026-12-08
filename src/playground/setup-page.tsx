import * as React from "react"
import { Text } from "@/registry/ui/text"
import { Stack, Container } from "@/registry/ui/layout"
import { InlineNotification } from "@/registry/ui/notification"
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/registry/ui/accordion"
import { StructuredList } from "@/registry/ui/structured-list"
import { Tag } from "@/registry/ui/tag"
import { cn } from "@/registry/lib/utils"
import { getDoc, parseFrontmatter } from "./docs"
import { Markdown } from "./markdown"
import { manifest, type Section } from "./manifest"
import { copyPrompt, missing, parts, written, type Part } from "./setup"

/** One part Vita still has to learn, under Finish setting up Vita: its page keeps the menu on that level. */
export function SetupPage({ id }: { id: string }) {
  const part = parts.find((p) => p.id === id)
  if (!part) return null
  const [section, slug] = part.doc.split("/") as [Section, string]
  const meta = getDoc(section, slug)?.meta
  const learn = `[${manifest[section].find((e) => e.slug === slug)?.title ?? slug}](#/${part.doc}) explains how Vita uses it.`
  const what = part.label.toLowerCase()
  const taught = !missing(part.files)

  return (
    <Container className="max-w-5xl py-5 md:py-8">
      <Stack gap="xl" className="stagger">
        <Stack gap="sm">
          <Text variant="large-title">{part.label}</Text>
          <Text variant="body-lg" tone="muted" className="max-w-prose">{taught || !part.until ? part.summary : `${part.summary} ${part.until}`}</Text>
        </Stack>
        {taught ? (
          <>
            <InlineNotification kind="success" title={`Vita knows ${what}`} />
            <Learned part={part} />
            <Markdown source={learn} />
          </>
        ) : (
          <>
            <InlineNotification kind="info" title={`Teach Vita ${what}`} subtitle={`Ask your agent: use ${meta?.setup_skill}.`} action={copyPrompt(meta?.setup_prompt)} />
            <Markdown source={`Your agent asks what it needs, then fills in \`${part.files[0]}\`. Once it's done, this page leaves the menu.\n\n${part.byHand}\n\n${learn}`} />
          </>
        )}
      </Stack>
    </Container>
  )
}

/**
 * A filled-in file's sections, from its first `##` heading: the title and the template's instructions above it stay
 * out, and so do the template's comments and any section left blank.
 */
function sections(md: string, demote = false) {
  const body = md.replace(/<!--[\s\S]*?-->/g, "")
  const at = body.search(/^## /m)
  const kept = (at < 0 ? body.replace(/^# .*$/m, "") : body.slice(at))
    .split(/^(?=## )/m)
    .filter((s) => s.replace(/^## .*$/m, "").trim())
    .join("")
  // Inside an accordion the persona's name is the h3, so its sections start at h4.
  return demote ? kept.replace(/^(#{2,4}) /gm, "##$1 ") : kept
}

/** What the maker taught, as Vita reads it: the product's sections, each persona, the brand's knobs. */
function Learned({ part }: { part: Part }) {
  const files = written(part)
  if (part.id === "brand") return <BrandSheet css={files[0]?.text ?? ""} />
  if (part.id === "users") {
    // The primary persona leads, open; the rest wait closed.
    const people = files.map((f) => ({ path: f.path, ...parseFrontmatter(f.text) })).sort((a, b) => Number(b.meta.primary === "true") - Number(a.meta.primary === "true"))
    return (
      <Accordion type="multiple" defaultValue={people.slice(0, 1).map((p) => p.path)}>
        {people.map((f) => {
          const { meta, body } = f
          return (
            <AccordionItem key={f.path} value={f.path}>
              <AccordionTrigger>
                <span className="flex items-center gap-2">
                  {typeof meta.name === "string" ? meta.name : f.path.split("/").pop()}
                  {meta.primary === "true" && <Tag size="sm" tone="brand">Primary</Tag>}
                </span>
              </AccordionTrigger>
              <AccordionContent><Markdown source={sections(body, true)} /></AccordionContent>
            </AccordionItem>
          )
        })}
      </Accordion>
    )
  }
  return <Markdown source={sections(files[0]?.text ?? "")} />
}

/** The first family in a font stack, or where it borrows another knob's. */
const family = (v = "") => (v.startsWith("var(") ? "Same as text" : v.split(",")[0].replace(/["']/g, "").replace(/ Variable$/, ""))

/** The knobs vita-theming sets, as written in theme.css, each beside a live sample of what it changed. */
function BrandSheet({ css }: { css: string }) {
  // One knob a line, comments out, so a value missing its `;` can't run into the next one.
  const k: Record<string, string> = Object.fromEntries([...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/--vita-([\w-]+)\s*:\s*([^;\n]+)/g)].map(([, name, value]) => [name, value.trim()]))
  // A knob theme.css leaves out keeps Vita's default.
  const set = (...parts: [string, string?][]) => parts.filter(([name]) => k[name]).map(([name, label]) => (label ? `${label} ${k[name]}` : k[name])).join(" · ") || "Vita's default"
  const face = (name: string) => (k[name] ? family(k[name]) : "Vita's default")
  const swatch = (cls: string) => <span aria-hidden className={cn("block size-4 rounded-full", cls)} />
  const sample = (cls: string) => <span aria-hidden className={cn("text-body leading-none", cls)}>Aa</span>
  const rows: { id: string; look?: React.ReactNode; knob: string; value: string }[] = [
    { id: "brand", look: swatch("bg-primary"), knob: "Brand colour", value: set(["brand-hue", "hue"], ["brand-chroma", "chroma"], ["brand-lightness", "lightness"]) },
    { id: "greys", look: swatch("bg-muted-foreground"), knob: "Greys", value: set(["neutral-hue", "hue"], ["neutral-chroma", "chroma"], ["warmth", "warmth"]) },
    { id: "radius", look: <span aria-hidden className="block size-4 rounded-sm border-2 border-primary bg-primary-subtle" />, knob: "Corners", value: set(["radius"]) },
    { id: "density", knob: "Density", value: set(["density"]) },
    { id: "sans", look: sample("font-sans"), knob: "Text typeface", value: face("font-sans") },
    { id: "display", look: sample("font-display font-semibold"), knob: "Heading typeface", value: face("font-display") },
    { id: "mono", look: sample("font-mono"), knob: "Code typeface", value: face("font-mono") },
    { id: "type", knob: "Text size", value: set(["type-base"], ["type-ratio", "scale"]) },
    { id: "motion", knob: "Motion", value: set(["motion-scale"]) },
  ]
  return (
    <div className="max-w-full overflow-x-auto rounded-lg bg-layer-1 px-2">
      <StructuredList
        condensed
        label="Your brand's theme knobs"
        columns={["Knob", "Set to"]}
        // Every value keeps a sample's slot, filled or not, so the values line up.
        rows={rows.map((r) => ({ id: r.id, cells: [r.knob, <span key="value" className="flex items-center gap-2"><span className="flex h-5 w-6 shrink-0 items-center">{r.look}</span>{r.value}</span>] }))}
      />
    </div>
  )
}
