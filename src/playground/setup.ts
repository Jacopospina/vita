/**
 * What a local copy of Vita still has to learn from its maker: the product, the users and the brand. A part is taught
 * once its files are filled in: in vita/ (written by the skills when someone tells Vita about their product and users)
 * or theme.css (written by vita-theming once the brand is set). Files starting with `_` are templates, and a file
 * still holding the `vita:unset` marker hasn't been filled in yet. Pages that teach a part carry its files as
 * `setup_files`, for their Setup tag and note. The published site has no maker of its own, so it never shows the
 * tag: it explains what the maker will teach Vita instead.
 */
import { getDoc } from "./docs"
import type { Section } from "./manifest"

const files = import.meta.glob(["/vita/**/*.{md,json}", "/src/styles/theme.css"], { query: "?raw", import: "default", eager: true }) as Record<string, string>

const filled = Object.entries(files)
  .filter(([path, src]) => !path.split("/").pop()!.startsWith("_") && !src.includes("vita:unset"))
  .map(([path]) => path.slice(1))

const covers = (want: string, path: string) => path === want || path.startsWith(`${want.replace(/\/$/, "")}/`)
const isFilled = (want: string) => filled.some((p) => covers(want, p))

/** The published site, as opposed to a local copy of Vita running on the maker's machine. */
export const isPublished = !import.meta.env.DEV

/** True when any of these paths isn't filled in yet (local copies only). */
export function missing(want: string[]): boolean {
  return !isPublished && want.length > 0 && !want.every(isFilled)
}

/** True when the page asks for setup and its files aren't there yet (local copies only). */
export function needsSetup(section: string, slug: string): boolean {
  const want = getDoc(section, slug)?.meta.setup_files
  return Array.isArray(want) && missing(want)
}

export interface Part {
  id: string
  /** As the docs menu names it, and the title of its page. */
  label: string
  files: string[]
  /** The page that teaches it: its skill and prompt come from that page's frontmatter. */
  doc: `${Section}/${string}`
  summary: string
  /** What Vita does until it's taught: shown only until then. */
  until?: string
  /** For the maker who fills it in without an agent. */
  byHand: string
}

export const parts: Part[] = [
  {
    id: "product",
    label: "Your product",
    files: ["vita/product.md"],
    doc: "foundations/content",
    summary: "What you make, who it's for and the job they need done. Vita builds your personae and words from it.",
    byHand: "Filling it in yourself? Delete its `vita:unset` line when you're done.",
  },
  {
    id: "users",
    label: "Your users",
    files: ["vita/personae/"],
    doc: "foundations/content",
    summary: "Who uses your product and the words they use.",
    until: "Until then, Vita writes for the average internet user.",
    byHand: "Writing them yourself? Start each one from `vita/personae/_template.md`.",
  },
  {
    id: "brand",
    label: "Your brand",
    files: ["src/styles/theme.css"],
    doc: "foundations/theming",
    summary: "Your brand's colours and type, so Vita's theme matches them.",
    until: "Until then, it looks like Vita.",
    byHand: "Filling it in yourself? Delete its `vita:unset` line when you're done.",
  },
]

/** A part's files as the maker filled them in, templates left out: what its page shows Vita learned. */
export function written(part: Part): { path: string; text: string }[] {
  return filled.filter((p) => part.files.some((want) => covers(want, p))).sort().map((path) => ({ path, text: files[`/${path}`] }))
}

/** What the maker still has to teach Vita, each part opening its own page (local copies only). */
export const pending = parts.filter((p) => missing(p.files)).map((p) => ({ id: `setup/${p.id}`, label: p.label, href: `#/setup/${p.id}` }))

/** A setup note's one action: the words to ask an agent, copied, with the outcome shown in the button. */
export function copyPrompt(prompt: string | string[] | undefined) {
  if (typeof prompt !== "string") return undefined
  return { label: "Copy prompt", onAction: () => navigator.clipboard.writeText(prompt), feedback: { success: "Copied", error: "Couldn't copy" } }
}
