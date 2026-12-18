---
title: Spacing
summary: One 2px-based scale, density-aware control sizes, and a hard ban on off-scale values.
status: stable
use_when:
  - Any padding, margin or gap
avoid_when:
  - Arbitrary values like p-[13px] → only steps on the scale
  - Off-scale steps (p-7, gap-7, m-9) → a step on the scale, since the audit rejects the rest
---

> [!IMPORTANT] Belonging has no gaps. Items that belong together (button sets, action bars, swatches, segments) touch at 0px, use `Group`, `ButtonSet` or `ActionBar`. Spacing is for separating things that don't belong together.

## Touch or space?

- **Belong together → touch.** Button sets, action bars, joined fields, swatches: 0px, one shape (`Group`, `ButtonSet`, `FormRow`).
- **One gutter between cards.** Cards on a page sit 20px apart (the grid gutter, `gap xl`) whether they sit side by side or stacked in a column; a different gap says the cards relate differently.
- **Different components → space and align.** A button next to a status, a field next to a hint: at least 8px apart (12px by default with `Inline`), vertically centred on each other.

## The scale

| Name | Tailwind | px at density 1 | Typical use |
|---|---|---|---|
| 3xs | `0.5` | 2 | Icon nudges |
| 2xs | `1` | 4 | Label → field |
| xs | `2` | 8 | Icon + label |
| sm | `3` | 12 | Compact containers |
| md | `4` | 16 | Default padding, siblings |
| lg | `6` | 24 | Form fields, roomy cards |
| xl | `8` | 32 | Between groups |
| 2xl | `10` / `12` | 40 / 48 | Between sections |
| 3xl+ | `16` `20` `24` `40` | 64–160 | Page whitespace |

## Sizes follow density

- **Control heights.** `h-control-xs` 20 · `sm` 24 · `md` 28 · `lg` 32 · `xl` 36, desktop-native density (mini · small · regular · large · extra large).
- **Field heights.** `h-field-sm` 36 · `md` 40 · `lg` 44, a step taller to hold the floating label.
- **Control insets.** `px-inset-sm` 6 · `px-inset` 8 · `px-inset-lg` 12.
- **One knob.** `--vita-density` scales the control sizes and the whole spacing scale (padding, margin, gap) together. The gaps are as much a part of density as the controls, so Compact tightens both.
- **Whole pixels at any density.** Each size and spacing step rounds to a whole pixel after density scales it (`p-3` at 0.9 is 11px, not 10.8px), because a fraction blurs edges and icons and renders equal gaps a pixel apart. Only steps on the scale round, so stay on it.
- **Move by whole pixels.** A translate or scale is never snapped to the pixel grid, so an icon, edge or 1px line moved by a fraction blurs: centre with flex or grid, and size a moving part from its measured box (`100cqw - 100%`, `h-full`) instead of summing steps.
- **Touch floors it at 1.1.** Under a finger (`pointer: coarse`) every size above, and the spacing with it, reads as if density were at least 1.1: `h-control-md` 31 · `h-field-md` 44. Small standalone controls add a 44px hit area with `tap`.

## Radius

- **`rounded-sm`.** Inner elements: tags, checkboxes, menu items.
- **`rounded-md`.** Controls.
- **`rounded-lg`.** Tiles and panels.
- **`rounded-xl`.** Modals.
- **`rounded-full`.** Pills, avatars, switches.
- **`rounded-disc`.** A square with its content centred: icon tiles, swatches, a square card around one mark. Square at Square, a circle at Round, in proportion to its side in between.

## Concentric radius

- **Inner radius = outer radius − padding.** A 20px container with 8px padding gives its children a 12px radius; never below 0.
- **Mark the container.** Use `scope-sm|md|lg|xl` instead of `rounded-*` on containers that hold rounded children.
- **Cap a corner that holds content.** After the slash goes the content's own radius plus its inset, in spacing steps, and text counts as 0: `scope-lg/3 p-3` around a title 12px in. The corner never passes the cap, and at Round it reaches it.
- **Derive the child.** Use `rounded-inner-{padding step}` (e.g. `rounded-inner-2` inside `p-2`); a second level uses `rounded-inner2-*`.
- **Derive the wrapper.** A container that wraps controls takes its radius from them: `rounded-outer-{padding step}` = control radius + padding (e.g. `rounded-outer-1 p-1` around 8px controls gives 12px). With a slash, the controls' radius stops at their own cap first: `rounded-outer-1.5/2.5` around rows whose text sits 10px in.
- **Never sharp.** Every container, row and band is rounded unless a component doc says otherwise.
- **Built in.** Segmented controls, toolbars, menus, lists, the composer, code snippets and modals already follow it.

## Elevation

- **`shadow-raised`.** Cards above the page.
- **`shadow-floating`.** Menus, popovers, tooltips.
- **`shadow-overlay`.** Modals, panels, toasts.

> [!NOTE] Anything that floats has a shadow; nothing in the page flow does. Nested corners always follow the concentric formula.
