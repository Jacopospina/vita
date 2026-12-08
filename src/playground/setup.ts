/**
 * Pages that need the maker's own input carry `setup_files` in their frontmatter. A page is set up once each of
 * those paths is filled in: in vita/ (written by the skills when someone tells Vita about their product and users)
 * or theme.css (written by vita-theming once the brand is set). Files starting with `_` are templates, and a file
 * still holding the `vita:unset` marker hasn't been filled in yet. The published site has no maker of its own, so
 * it never shows the label: it explains what the maker will teach Vita instead.
 */
import { getDoc } from "./docs"
import { manifest, type Section } from "./manifest"

const files = import.meta.glob(["/vita/**/*.{md,json}", "/src/styles/theme.css"], { query: "?raw", import: "default", eager: true }) as Record<string, string>

const filled = Object.entries(files)
  .filter(([path, src]) => !path.split("/").pop()!.startsWith("_") && !src.includes("vita:unset"))
  .map(([path]) => path.slice(1))

const isFilled = (want: string) => filled.some((p) => p === want || p.startsWith(`${want.replace(/\/$/, "")}/`))

/** The published site, as opposed to a local copy of Vita running on the maker's machine. */
export const isPublished = !import.meta.env.DEV

/** A local copy with a vita/ folder, filled in or not: installing is behind the maker. */
export const installed = !isPublished && Object.keys(files).some((p) => p.startsWith("/vita/"))

export const INSTALLATION = "getting-started/installation"

/** True when any of these paths isn't filled in yet (local copies only). */
export function missing(want: string[]): boolean {
  return !isPublished && want.length > 0 && !want.every(isFilled)
}

/** True when the page asks for setup and its files aren't there yet (local copies only). */
export function needsSetup(section: string, slug: string): boolean {
  const want = getDoc(section, slug)?.meta.setup_files
  return Array.isArray(want) && missing(want)
}

/** The part of the product each setup file teaches Vita, as the docs menu names it. */
const parts: Record<string, string> = { "vita/product.md": "Your product", "vita/personae": "Your users", "src/styles/theme.css": "Your brand" }

/** What the maker still has to teach Vita, in docs order, each opening the page that teaches it (local copies only). */
export const pending = (Object.keys(manifest) as Section[]).flatMap((s) =>
  manifest[s].flatMap((e) => {
    const meta = getDoc(s, e.slug)?.meta
    const want = meta?.setup_files
    if (!Array.isArray(want)) return []
    return want.filter((f) => missing([f])).map((f) => ({ id: `setup/${f}`, label: parts[f] ?? String(meta?.setup_title ?? e.title), href: `#/${s}/${e.slug}` }))
  }),
)
