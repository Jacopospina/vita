---
name: vita-motion-design
description: Decide whether and how anything should animate in a Vita product, durations, easings, choreography, reduced motion. Use when adding transitions, animations, micro-interactions, entrance/exit effects, loading motion, or when someone asks to "make it feel smoother/alive".
---

# Vita Motion Design

Motion only explains change, so people can trust every movement to mean something. Read `.vita/docs/foundations/motion.md` for the full rules.

## Step 1: nothing snaps

Vita transitions every property change by default and morphs variants. Your job is to keep it that way and to use the right character:

- **Productive** (default): task-focused changes, states, dropdowns, reveals, tables.
- **Expressive**: significant moments, page changes, the primary action, alerts and notifications appearing, movement that carries meaning.
- **Glyphs**: an icon that changes with state is a `SwapIcon`: the old glyph morphs into the new one (copy → check), where swapping the `as` of a plain `Icon` would snap. Between the sun and the moon, a light and dark switch, it orbits instead, with nothing to set.
- **A button becomes what it opens (Liquid).** A button that opens a popover, menu or modal flows into it: the overlay starts as the button (its place, size, corners and colour), widens into itself while the button's label fades, covers the button's place, and pours back into the button when it closes. Only one of them is ever on screen. Vita's `PopoverContent`, `MenuContent` and `ModalContent` do it whenever their Trigger opened them; an overlay you build on Radix yourself takes `useLiquid()` on its content. Fields (Select, Dropdown, Combobox, Date picker) keep their place and their list grows from them. `liquid={false}` needs a designer's approval.
- **Values**: numbers use `AnimatedNumber` (slot-machine roll, staggered, fading); changing text uses `AnimatedText` (letter-by-letter stagger, slide up, fade in).
- **Text keeps its weight and its focus.** Never blur anything that holds words, in or out, and never transition `font-weight`: a label takes its new weight at once, because a blur or a weight stepping through its faces reads as the letters swelling and thinning.
- **Reorders and layout jumps**: wrap the state change in `morph()` and give moving items a `view-transition-name`.
- **The space a thing leaves closes over time.** When an item leaves a row, check its NEIGHBOURS, not just the item: a field that fills the row (`flex-1`), the next chip, the button after it. Close the space with it: `Tag onDismiss` does it for you; for your own items use `collapseOut(el)` with `useExit`, or wrap optional controls in `reveal-x` and pull back their gap (`-ml-2` while closed). An exit that fades the item and then lets the row jump is still a snap.
- **Nothing travels on arrival.** A floating surface appears in place and its size glides only after its first paint, because a transition on `top`/`left` (or a translate that places it) flies it in from where it never was.
- **Content that pages slides.** Paged content rides a track that slides under the container's edge, and the container's size moves in the same duration, computed ahead rather than measured after, so the size and the slide move as one.
- **Every state of an interactive thing eases.** Hover, pressed, focus, open or selected and disabled each get a transition (colours `duration-fast-02`, press `duration-fast-01`). Changing one state (a colour, a fill) means checking all of them.
- **Test the neighbour.** Add and remove every optional item (applied filters, clear buttons, counts) and watch the widest sibling. If it changes size in one frame, it snaps.

## Step 2: prefer what the component already does

Vita components ship with correct motion, Liquid included: Modal, Popover, Menu, Tooltip, Toast, Accordion, RightPanel, Toggle, Button press, Skeleton. **Keep their animation as it ships,** because it already follows Vita's choreography and anything added on top fights it.

- **Changing page:** `usePageTransition`, with the page's major regions in `stagger`, and its `container` so a page still showing Skeletons waits unseen (`data-waiting`, up to 1.5s) and rises whole. The old page sinks out, then the new one rises in, so never time a page swap by hand.
- **An app's column:** it folds while its rows leave and grows before the next rows arrive, never standing empty; between two open tabs that both have one it stands and only its rows swap (`.vita/docs/patterns/app-column.md`).
- **Waiting for a page's data:** `Pending` around each region that waits. It shows nothing for 300ms, then its Skeletons, then the content rising into their place.

## Step 3: pick only tokens, which follow the motion scale and reduced motion

| Situation | Classes |
|---|---|
| Hover / color change | `transition-colors duration-fast-02 ease-productive` |
| Press / toggle / tick | `duration-fast-01` |
| Small reveal near a control | `animate-enter-scale` / `animate-exit-scale` |
| Content swapped in place | `animate-enter-fade` |
| System message arrives | `animate-enter-slide-up` |
| Panel from an edge | `animate-enter-panel-right` / `animate-exit-panel-right` |
| Height expand | `animate-expand` / `animate-collapse` |
| Physical, draggable, thumbs | `ease-spring` |
| Big moment (onboarding done, hero) | `ease-expressive-*` + `duration-slow-01`, **one at a time** |

## Choreography rules

- Exit faster than enter: about half the time, so the next thing never waits on the last.
- Leave, then enter, never both: two contents that take turns in one place never show at once.
- What's already open replays nothing: a tab, column or page brought back shows as it was.
- Distance sets duration.
- One thing moves at a time.
- Stagger ≤ 40ms, and ≤ 6 items, for words, digits and items in a group; a page's regions come 70ms apart through `stagger`.
- Animate only `transform` and `opacity`, except height collapse on small content.
- Loops only for indeterminate loading.

## Reduced motion

Vita automatically turns movement into fades under `prefers-reduced-motion`. Your job:

- Show essential information in the end state, not only in the movement, because under reduced motion the end state is all people see.
- Check `matchMedia("(prefers-reduced-motion: reduce)")` before any JS-driven animation, because Vita's automatic fades cover only its CSS tokens.
- Wrap decorative spins in `motion-safe:`.

## Anti-patterns (reject)

- Bouncy entrances → productive UI enters straight, and only expressive arrivals dip once with gravity.
- Parallax → content moves with the scroll as one surface.
- Attention-seeking pulses on CTAs → the primary stands out by being the only primary.
- `animate-bounce` or `animate-ping` → `animate-enter-*` / `animate-exit-*`.
- Durations over 400ms for UI chrome → `duration-fast-01` to `duration-slow-01`.
- Animating layout (width/top) on large surfaces → `transform` and `opacity`.
- Motion that delays a user's next action → the next action works while the motion plays.
