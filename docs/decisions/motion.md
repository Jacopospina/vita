---
title: Motion
summary: Nothing snaps, except page load, global appearance swaps and floating-surface sizing, which never animate per element.
status: accepted
date: 2026-10-01
decided_by: Jacopo
related: [motion, principles]
---

## Decision

- **Every state change transitions** (global productive transitions, FLIP for layout).
- **Page load doesn't animate layout.** Transitions and FLIP wait until fonts and layout settle.
- **Theme, preset and tint swap in one cross-fade**, never thousands of per-element transitions.
- **Floating surfaces are measured, not animated**, they never grow from 0.
- **Entrances never leave a filter behind** (it breaks glass inside).
- **Numbers swap digit by digit,** old and new moving together, never clipped, always regular weight.
- **Dropdown lists slide in from below.** No scale, no width growth.

## Why

- **Per-element transitions on load and theme switches** caused glides from the top left and lag.

## Rejected, avoid

- **Slot-machine reels in a clipping window.**
- **Animating a popover's width or a list's options while it opens.**

## Revisit when

- **A new global appearance knob appears** (route it through the cross-fade).

## Revision, 2026-10-01

- **Static layout never moves.** Layout glide (FLIP) is opt-in, only for lists whose items are added, removed or reordered. Stack and Inline no longer glide by default: font loading and reflow made headings and buttons drift.
- **No transition before styles exist.** The page sets the boot flag before any CSS applies, and style hot-updates (development) apply with transitions off, otherwise every element animated from its unstyled, top-left default.

## Revision, 2026-12-21: Liquid

- **A button becomes the overlay it opens.** Popover, Menu and Modal opened by their Trigger grow out of the button (its place, size, corners and colour) and flow back into it on close; the button hides while the overlay is open, so only one of them is ever on screen (*Motion → Liquid*, `useLiquid`).
- **A popover or menu covers its button.** The button's place is the overlay's first place, so nothing is left behind when the button hides.
- **Still measured, not animated.** The surface is laid out at its final size on its first frame and revealed from the button's shape with a clip, so "floating surfaces never grow from 0" holds: nothing inside reflows, and it grows from the button, not from nothing.
- **Fields keep their place.** Select, Dropdown, Combobox and Date picker keep their field on screen and their list grows from it.
- **Off needs a designer.** `liquid={false}` fails the audit (`liquid-off`) without a `vita-allow` reason.

### Why

- **A button and what it opens are one thing in two states.** A popover that scales in beside its button shows two things where there's one, and the eye has to jump between them. Flowing one into the other keeps the person's eye on the same spot, like water changing shape.

### Rejected, avoid

- **Opening beside the button with the button hidden.** It leaves a hole where the button was.
- **Animating the overlay's width and height.** Everything inside would reflow on every frame; a clip reveals the final layout instead.
- **A caret on a liquid popover.** It would point at a button that's no longer there.


## Revision, 2026-12-21: what Paper learned

- **Text never blurs and keeps its weight.** No keyframe blurs, and `font-weight` left the transition lists: a label takes its new weight at once.
- **Nothing between two pages.** A new page that still shows placeholders waits unseen, up to 1.5s, then rises whole (`usePageTransition`, `data-waiting`).
- **A frame never stands empty.** An app's column folds away while its rows leave and grows before the next rows arrive; between two open tabs that both have one, it stands ([App column](#/patterns/app-column)).
- **One loader before the frame exists.** A product starting or an app opening shows its name under a forward-only line, once, then arrives left to right ([App loading](#/patterns/app-loading)). It is the only whole-page loader: Loading's frame-first rule cannot apply while there is no frame.
- **Arrivals end on the clock.** A tab out of sight plays no animation, so no step waits on an animation's end alone, and a part's hidden start lives only in its animation's backwards fill.

### Why

- **A blur reads as weight.** Letters passing through a blur look as if they swell and thin, and a static font stepping from regular to medium shows the faces in between.
- **A page in between is a page nobody asked for.** Rising skeletons and then swapping them for content shows the eye two pages where one was asked for; an empty column says something is missing.

### Rejected, avoid

- **Blur on shapes that hold words.** Toasts, dialogs and capsules rise and fade instead, as text does.
- **A fixed delay for the new page.** It shows a page that drew late at full strength under the old one's leave.
