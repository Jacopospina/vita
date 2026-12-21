---
title: Color
summary: Semantic tokens only. Color communicates interactivity, status and hierarchy; it never decorates.
status: stable
use_when:
  - Coloring anything, via semantic utilities (bg-layer-1, text-muted-foreground, border-border-subtle)
avoid_when:
  - Palette colors in product code (bg-blue-500) → semantic tokens, since palette utilities don't exist
  - Hex/rgb/oklch literals → only semantic tokens
  - Color as the only carrier of meaning → pair it with an icon and text
---

> [!IMPORTANT] Two layers: **palette** (13 hues × 11 steps, primitives) feeds **semantic tokens** (what product code uses). Product code never touches the palette.

## The palette

- **13 system hues.** Red, orange, yellow, green, mint, teal, cyan, blue, indigo, purple, pink, brown, gray.
- **11 steps each.** 50 → 950 on one shared lightness curve; step 500 is the exact system color.
- **For charts and new tokens only.** Available as `--vita-palette-{hue}-{step}` variables, never as utility classes.

## Semantic families

| Family | Tokens | Rule |
|---|---|---|
| Surfaces | `background` · `layer-1..3` · `raised` · `field` · `inverse` · `overlay` | Each nesting steps one layer. Floating things use `raised`. Fields are white at low opacity (55% light, 6% dark), so the surface beneath shows through. |
| Text | `foreground` · `muted-foreground` · `helper` · `placeholder` · `disabled-foreground` | Two text levels per region at most. |
| Interactive | `primary` (+ `-hover` `-active` `-foreground` `-subtle` `-subtle-foreground`) · `secondary` (a faint primary wash with primary text) · `link` · `focus` | Brand color means "you can act here". Its label, `primary-foreground`, is white, or black on a light brand; `primary-subtle-foreground` is primary text on the wash (brand tags). |
| State | `hover` · `active` · `selected` · `selected-foreground` | Hover and pressed are translucent washes that work on any layer. Selection is the primary wash, or the solid primary inside `selection-solid` (rule 5). |
| Divider | `divider` | The alt border for lines inside a container (row separators, inner dividers). Softer than `border`, translucent so it works on any layer; firmer in increased contrast. |
| Icon surface | `icon-surface` · `icon-surface-solid` | The IconPlaceholder tile. `icon-surface` (tint) is a faint dark wash (5% black) for white surfaces; `icon-surface-solid` is a white tile for grey list groups. Both are faint lifts in dark mode. |
| Support | `success` · `warning` · `error` · `info` (+ `-subtle`, `-foreground`) · `on-color` | Status only. Text on tints uses `-foreground`; text on a solid fill uses `on-color`, white whatever the brand. |
| Lines | `border-subtle` · `border` · `border-field` · `border-strong` | Fields use `border-field`: soft at rest, `border-strong` on hover, the focus ring on focus. Increased contrast restores a ≥ 3:1 field border. |
| AI | `ai-foam` · `ai-shallow` · `ai-water` · `ai-deep` · `ai-foreground` · `ai-spectrum` · `ai-subtle` · `text-ai` | Sofia's water, one lagoon read by depth (`docs/decisions/sofia-is-water.md`): the edge over white sand, a hand's depth, the turquoise, the blue where the floor drops. `ai-spectrum` is the ring (edge to deep and back) for the AI outline; `text-ai` paints the words that say AI made something ("Drafted by …") in `ai-foreground`, the deep water dark enough to read. Only for AI provenance. |

## Status semantics

One map from meaning to colour and glyph, used by every status surface (`registry/lib/status`). If a status looks different anywhere, that's a bug.

| Meaning | Colour | Glyph | StatusIndicator kinds | Examples |
|---|---|---|---|---|
| Success | Green `success` | CheckmarkFilled | `success` | Live, Healthy, Passed, Saved |
| Warning | Orange `warning` | WarningAltFilled | `warning`, `caution` | Rate limited, Expires soon, Flaky |
| Error | Red `error` | ErrorFilled | `error`, `critical`, `paused` | Failed, Down, Degraded, Paused, destructive actions, a count of what's left to do |
| Info | Blue `info` | InformationFilled | `info`, `in-progress`, `queued`, `incomplete` | Deploying, Queued, Evaluation finished |
| Neutral | `muted-foreground` |, | `draft`, `pending`, `not-started`, `undefined`, `unknown` | Draft, Awaiting approval |

- **Icons use the base colour; words use `-foreground`.** A glyph is `text-error`; text on a tint is `text-error-foreground`.
- **Brand never means a status.** In-progress is info blue, not the primary colour.
- **Categories are neutral or brand.** List rows, icon tiles and tags for categories (Agents, Integrations, Zendesk) never borrow a status tone.
- **Enforced.** `pnpm audit:ds` flags status colours used as decoration, status tones on category rows and tiles, and glyphs that don't match their colour.

## Rules

1. **Neutral first.** About 90% of a screen is greys. More than one brand-colored element per region means hierarchy has collapsed.
2. **One accent.** No secondary brand colors. Charts use the palette; everything else uses semantic tokens.
3. **Status colors are reserved.** Green is success, red is error, destructive or left to do (a `Counter`), orange is warning. A red "Sale" badge is a bug.
4. **Dark mode is its own palette.** Surfaces get lighter as they rise; system colors brighten. Never write `dark:` overrides.
5. **Selection takes the solid primary on grey.** The wash is mixed for the page, so on a grey container (layer-2 and up) it reads brighter than the card in light mode and darker than it in dark mode. Give that container `selection-solid` and its selected rows take the primary, the brand's 500 step, with its label colour; `ListGroup` already does.
6. **Selection rests grey when its list isn't in use.** A list you work through row by row (a mailbox's threads, a chat list, a file table) takes `selection-focus`: its selected row is the primary tint while focus is anywhere in the list, and a neutral grey once the person clicks or tabs elsewhere, so only the list in use shows its selection in colour. The row's text keeps its colours.

## Contrast

> [!WARNING] The standard system blue and red with white text reach about 4:1, which is fine for 16px+ and bold labels but short of AA 4.5:1 for small text.

- **Increased contrast is automatic.** When the OS asks for more contrast, Vita switches to the high-contrast variants (blue 7.6:1).
- **Force it per product.** Set `data-vita-contrast="high"` on `<html>` for regulated or accessibility-critical products.
- **Text on tints always passes.** Every `-foreground` token uses the high-contrast variant.
- **Labels follow the brand.** `primary-foreground` stays white until white drops under APCA Lc 45, then turns black. APCA, because WCAG 2's ratio would turn Vita's blue and most oranges black, though white reads better on them.

## Material

- **Floating surfaces are glass.** Tiers, blur, fill and the `elevated` surface live in [Material](#/foundations/material).

