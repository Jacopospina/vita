---
title: App loading
summary: The one wait before a product or an app can draw anything, then its arrival. The name alone under a line that only moves forward, once per opening, then the interface arrives left to right.
status: experimental
use_when:
  - A product starting, from its first paint until its shell can draw
  - An app opening inside a product, until its own code and first data are in
avoid_when:
  - A region waiting for its data → Skeletons on the Loading timeline, the frame already standing
  - Moving between pages of one place → Page transition in Motion
  - A wait that can be measured → ProgressBar
related: [loading, thinking, progress-bar, side-navigation, app-column, ui-shell-left-panel]
---

> [!IMPORTANT] Before anything of a product or an app can draw, there is no frame to keep in place, so [Loading](#/patterns/loading)'s frame-first rule can't apply yet. That one wait gets the name of what is opening and a line that says it is on its way.

## The loader

1. **The name alone.** The product's or app's name, large, in the primary font and the plain foreground colour, under a line at the top of the viewport. No icon, no spinner, no orb.
2. **The line only moves forward.** It starts from zero with a small first step, so the wait reads as started, creeps on while the wait lasts, and runs to its end once the interface is ready. It never jumps back or restarts.
3. **Once per opening.** The name animates in once and then holds. A re-render, a hot update or a handover never replays it.
4. **One wait, one loader.** When an app opens as the product starts, the product's loader covers both, and the app shows no loader of its own.
5. **A least time.** It stands at least 900ms, so a fast start never flashes a name nobody could read.
6. **Leave together.** The line runs to its end, then the line and the name leave together, fast: the line slides up out of the top edge. Nothing of the interface shows before then, and no half-drawn frame shows after.
7. **Only the navigation stands.** While an app's loader shows, the product's navigation, the line and the name are all there is: floating parts (an assistant's button, a page's actions, a tab strip) wait, and arrive last.
8. **From the first paint.** A product starting draws its loader in its HTML, styled before any script runs, so the first frame already is the loader.
9. **Inside its tab.** With several [Document tabs](#/components/document-tabs) open, an app opening for the first time loads inside its own sheet, its name at the same inset from the sheet's corner as from the window's; the viewport's line stays still.

## The arrival

Once the loader has gone, the interface arrives in reading order, left to right, one group after another, 70ms apart (the `stagger` step):

1. **The rail**, on a product's start only. Its surface fades in where it stands, and its rows follow.
2. **The app's column.** While the loader stands there is no column, not even an empty one ([App column](#/patterns/app-column)). It grows from zero, from its start (`duration-moderate-02`, `ease-productive-enter`), and its rows follow once it has fully opened.
3. **The page's content**, region by region, once the column has grown.
4. **The far right last**: the page's floating actions, then a docked assistant's button.

- **Six beats at most.** Within a group, items rise 30ms apart, and the sixth and every one after it share the last beat.
- **Nothing travels.** Rows rise a few pixels and fade in where they will stand.
- **Between apps the rail stands,** so the arrival starts at the column. Pages of one place use the page transition instead ([Motion](#/foundations/motion), Page transition), and never while an arrival plays.
- **Reduced motion** keeps only the fades: the name and the parts fade in at once, and the line steps instead of gliding.

## Rules

1. **End on the clock.** Every step ends on a timer as long as its own animation, whichever comes first with the animation's end. A tab out of sight plays no animation; a step that waits for one would never end there.
2. **Rest visible.** The hidden start belongs only to the running animation (`animation-fill-mode: backwards`), never to a base style cleared later, so a part whose animation never runs is simply there.
3. **Out of sight, no motion.** A tab opened in the background skips the loader and the arrival and shows the interface as it is; a tab put out of sight midway ends at once.
4. **Nothing left behind.** When the arrival is done no part stays marked, hidden or on its own layer, so nothing that mounts later replays it.
5. **The name never changes weight.** Its letters arrive by moving and fading only, and stay on one layer through the reveal, so the name never reads lighter or heavier as it lands.
