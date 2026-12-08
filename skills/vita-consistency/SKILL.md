---
name: vita-consistency
description: Make any Vita screen look like it was designed by the same person as every other screen, hierarchy, spacing rhythm, alignment, surfaces, color restraint, typography roles, density. Use when building or polishing a screen, when asked to "make it look better/cleaner/more consistent", or when reviewing UI visually.
---

# Vita Consistency

Consistency comes from rules, not taste. Run this checklist on every screen, top to bottom. Every "no" gets fixed with a Vita token or component, so the fix holds on every screen and not only this one. Each section rests on a perception principle (proximity, common region, similarity, continuity, figure and ground, hierarchy): when an item fails and you need the why, or the fix isn't on this list, the `vita-psychology` skill has it.

## 1. Hierarchy (squint test)

- [ ] The most important thing is found first. Exactly **one** `title-1` (via `PageHeader`) and **one** primary button in view.
- [ ] Heading levels step down one at a time: `title-1` → `title-2` sections → `title-3` subsections → `headline` groups.
- [ ] Hierarchy comes from size, weight and position. Color is not used to rank things.
- [ ] At most two text colors per region: `text-foreground` + `text-muted-foreground`. `text-helper` only for helper text and metadata.

## 2. Rhythm & spacing

- [ ] Things that belong together touch (0 gap): button sets, action bars, swatches, segments. Use `Group`/`ButtonSet`/`ActionBar`.
- [ ] Every component stays inside its own box and nothing in it overlaps: measure the parts against the box (labels, knobs, ends) at more than one size, because a picture at one size hides what spills at another.
- [ ] One gutter: cards on a page are 20px apart (the grid gutter, `Stack gap="xl"`) in every direction. A column of stacked cards uses the same gap as the cards beside it; measure it, because a few pixels off look right alone and wrong side by side.
- [ ] One meaning, one surface: a row of related numbers is one `KpiGroup`, related cards one `TileSet`, related rows one `ListGroup`. Separate cards with gaps between them say "these are different things".
- [ ] Different components side by side have a real gap (≥ 8px, `Inline` default 12px) and are vertically centred on each other.
- [ ] Gaps inside groups are smaller than gaps between groups: related `xs`, siblings `md`/`lg`, sections `xl`/`2xl`.
- [ ] Form fields are 24px apart (`Form` handles this). Sections are 32–48px apart.
- [ ] Container padding is consistent: tiles `p-4` (compact) or `p-6` (roomy), one of the two per screen, so the screen keeps one rhythm.
- [ ] Every value is on the scale (the audit enforces this).

## 3. Alignment

- [ ] Everything aligns to the grid's left edge. There are no centred body text or forms in product UI (empty states and login are the exceptions).
- [ ] Numbers are right-aligned with `tabular-nums` in tables and metrics.
- [ ] Icons are optically aligned with their text by Vita's components themselves, so leave their margins alone: a nudge on top moves the icon off again.

## 4. Surfaces & depth

- [ ] One surface step per nesting: `background` → `layer-1` → `layer-2`. No card inside a card.
- [ ] Borders are used sparingly: whitespace first, `border-border-subtle` second, `border` for fields only.
- [ ] Only floating layers have shadows (`shadow-floating` / `shadow-overlay`), because a shadow says "this floats": tiles and cards stay flat, resting or hovered.
- [ ] Radius is concentric: inner = outer − padding. Containers use `scope-*`, children `rounded-inner-{padding}`. A corner with content in it stops at that content's radius plus its inset, text counting as 0 (`scope-lg/3 p-3` around a title), so no curve crowds what sits in it.
- [ ] Every corner follows the theme. A surface, row, tile or picker option is rounded by a Vita radius (`rounded-sm|md|lg|xl`, `scope-*`), so it follows whatever radius the product picks, where `rounded-none` would stay sharp. `rounded-inner-*` only inside a `scope-*` parent: without one it computes radius-md minus the padding, which is often 0 (a sharp corner the theme can't reach).
- [ ] Buttons keep their squircle. To fit a Button or IconButton to a bar, change its height (`h-8`, `size-8`), because its corners are its own: `rounded-*` or `corner-shape` is dropped, and a test fails.
- [ ] Check at two radii. Flip the theme radius (Square, Default, Round): every corner must change with it. One that stays sharp at Default is a bug. At Round a square with its content centred (an icon tile, a swatch) is a circle (`rounded-disc`), and no curve comes closer to text than the text's own inset.

## 5. Color restraint

- [ ] The screen is about 90% neutral. Brand color only marks "you can act here" (primary, links, selection, focus).
- [ ] Status colors appear only for status, always with an icon and text.
- [ ] The AI gradient appears only on AI-generated content.

## 6. Components used the same way everywhere

- [ ] The same action has the same label, icon and position as on other screens (`vita/taxonomy.json → actions`).
- [ ] Controls in a row share one size (`sm`/`md`/`lg`), matching density.
- [ ] Icons come from the Vita set, at sizes `sm` (inline) or `md` (standalone), and are the same icon for the same concept.

## 7. States are designed, not forgotten

For every data region, confirm it has:

- **Loading:** a skeleton.
- **Empty:** an `EmptyState` of the right kind.
- **Error:** an inline error or error empty state, with retry.
- **Overflow:** truncation rules applied.

Also check disabled and read-only states per their patterns, dark mode and 200% zoom.

## Output

When asked to polish, return:

1. The checklist items that failed.
2. The exact Vita-native change for each.
3. The code.
