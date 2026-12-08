/**
 * Kept out of setup.ts, which reads theme.css: the headers import this, and saving theme.css would otherwise reload
 * the docs and the showcase instead of restyling them in place.
 */
import { manifest, type Section } from "./manifest"

/** A local copy with a vita/ folder, filled in or not: installing is behind the maker. */
export const installed = import.meta.env.DEV && Object.keys(import.meta.glob("/vita/**/*.{md,json}", { query: "?raw" })).length > 0

export const INSTALLATION = "getting-started/installation"

/** A section's pages as the docs menu lists them. */
export const listed = (s: Section) => manifest[s].filter((e) => !(installed && `${s}/${e.slug}` === INSTALLATION))
