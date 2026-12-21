---
title: Motion
summary: Choreography is everything. Nothing snaps, every change transitions, variants morph like liquid, a button flows into the overlay it opens, numbers roll and text reveals.
status: stable
use_when:
  - Always, motion is on by default for every property change
avoid_when:
  - Switching transitions off on a component → tune duration or easing instead
  - Raw durations or cubic-beziers (duration-300, ease-[...]) → use tokens
  - Decorative loops, parallax, attention-seeking bounces → motion only where something changes
---

> [!IMPORTANT] Vita reflects the life of the product behind it. If a position, size, color, value or variant changes, it moves there, it never jumps.

## Two characters

- **Productive.** Efficient, responsive, subtle and out of the way. The default for moments where the user is focused on a task: button states, dropdowns, revealing more information, rendering tables and charts.
- **Expressive.** Enthusiastic, vibrant, highly visible. For significant moments: opening a new page, pressing the primary action, system alerts and notifications appearing, or when the movement itself carries meaning.

## Who uses which

| Productive (`motion-productive`) | Expressive (`motion-expressive`) |
|---|---|
| Hover, press and focus states | Page enter and leave choreography |
| Dropdowns, menus, tooltips, popovers | Modals opening |
| Accordions, disclosures, reveals | Primary button press |
| Table sorting, pagination, data rendering | Toasts and notifications appearing |
| Checkbox, radio, toggle state | Side panels sliding in |
| Field validation messages, modal exits (fall / send) | Tab underline and segmented pill travel |
| Search clear, file rows | Number rolls and text reveals |

> [!TIP] Unsure? If the user is mid-task, it's productive. If the moment deserves attention or the movement itself means something, it's expressive.

## Nothing snaps

1. **Every property transitions.** Color, background, border, radius, shadow, opacity, transform, width, height, padding, gap and font size animate by default, even to and from `auto`.
2. **Variants morph.** Changing a button from secondary to primary, sm to lg, or light to dark transforms the same element; nothing is swapped.
3. **Indicators slide.** The tab underline and the segmented-control pill travel between options.
4. **Lists re-flow.** Re-sorting a table glides each row to its new place (View Transitions via `morph()`).
5. **Pages choreograph, never fade as a whole.** On navigation the page's major containers sink out in sequence (fast), then the new page's containers rise in, 70ms apart (`usePageTransition`, below).
6. **Everything enters and leaves.** Components mount with an entrance (rise, scale or slide) and play an exit before they disappear, dismissed notifications, removed tags, deleted files.

## Liquid

> [!IMPORTANT] A component and the overlay it opens are one thing in two states. Between them it flows like water: it changes shape, it never swaps.

1. **A button becomes what it opens.** Clicking a button that opens a popover, a menu or a modal turns the button into that overlay. Its surface widens out of the button's place, size, corners and colour, the button's label fades as the overlay's content shows, and the button is gone while the overlay is open. Only one of them is ever on screen.
2. **It flows back: the open, rewound.** Closing (Escape, a click outside, ×, choosing an item) plays the very same morph backwards, frame for frame and at the same speed, so the overlay pours back into the button's shape and colour and the button is there again as it lands. Closed while still opening, it turns round where it is; reopened while closing, the same.
3. **The button's place is the overlay's first place.** A popover or menu covers its button instead of opening beside it, so nothing is left behind. A modal travels from the button to the centre of the screen while it grows. A modal whose action succeeded still flies up and away (*Modal → Exit choreography*): the work went somewhere, so it doesn't come back.
4. **Built in.** `PopoverContent`, `MenuContent` and `ModalContent` do it whenever their Trigger opened them (`useLiquid`). A modal opened from a button's own click handler grows from that button too, Trigger or not. Opened any other way (a shortcut, a timer, a right-click) there's no button to flow from, and they play their own enter and exit.
5. **Fields keep their place.** A field that opens a list (Select, Dropdown, Combobox, Date picker) stays on screen, because it's where people read and type the value; its list grows from it instead.
6. **Same rule, bigger scale.** Variants of one component already morph (*Nothing snaps*, 2); a component and its overlay are variants of one thing too.
7. **A click is one gesture.** A menu opens on the press and covers its button, so the release of that same click lands on an item: it picks nothing. A press held on the button, dragged onto an item and released there does pick it.
8. **Off only with a designer's approval.** `liquid={false}` fails the audit (`liquid-off`) unless a `vita-allow` line gives the reason.
9. **Between places, one material.** A morph between places of one surface (a launcher, a card, a side panel) keeps one material in all of them. The travelling box carries the fill, frost, rim, corner and shadow through the change, and each element's own surface steps aside in both pictures, so the glass never fades or doubles.
10. **Contents hand over at once.** Inside the box, the old contents give way to the new with no blur (text never blurs) and no empty box between. A part both places share, such as an agent's mark, is pinned so it never jumps.
11. **Shrinking never overshoots.** Flowing into a smaller control eases out, so the box never dips under the control's own height, and the control's picture slides home with the box instead of snapping at the end.
12. **Name it only while it moves.** A `view-transition-name` makes an element a backdrop root, so glass inside it loses its frost. Name elements only for the transition and take the names off after.

| Phase | Duration and easing | What moves |
|---|---|---|
| Flow out | `duration-moderate-02` (a modal, which travels: `duration-slow-01`), `ease-morph` | The surface takes its shape in the first 80% and lets its shadow out in the rest. The button's label fades over the first 30% and its fill over the first 60%; the overlay's own content fades in from 30% to 80%. Never both at full strength at once |
| Flow back | The flow out's duration, `ease-morph` | The flow out rewound: the same frames played backwards |
| Reduced motion | `duration-fast-02` fade | Nothing changes shape: the overlay fades in over the button's place and out again |

The surface is never resized while it flows: it's laid out at its final size from its first frame and revealed from the button's shape (a clip), so nothing inside it reflows.

## Text choreography

- **Numbers swap, never clipped.** `AnimatedNumber`: the old digit and the new one move together, one line apart, like a conveyor, up when the value grows, down when it shrinks, fading as they leave and arrive. Digit positions stagger from the last digit. No box ever cuts them off.
- **Text reveals.** `AnimatedText`: letter by letter, each sliding up from below and fading in, 18ms apart (capped so long labels finish in ~0.6s).
- **Text never blurs.** Letters, digits and every region that holds words move and fade, and never pass through a blur, which reads as the weight swelling and thinning. Only shapes with no words (a radio's dot) may sharpen in.
- **Weight changes at once.** A label going regular to medium (a row becoming current, a tab coming forward) takes its new weight in one frame: a font's faces between the two would show as steps, so `font-weight` is in no transition list.
- **Where it's built in.** Every `Text`, `Button` and `Tag` label, toggle state text, dropdown values, counts, slider values, loading messages, validation messages and status labels. Icons that swap (menu ↔ close, show ↔ hide) scale in.

## State changes never snap

1. **Indicators stay mounted.** Checkmarks, radio dots, selected marks and menu checks scale and fade in *and* out; they never unmount on state change.
2. **Icons morph.** `SwapIcon` turns the old glyph into the new one, outline into outline (copy → check, menu → close): pieces fold away or grow in, nothing cross-fades. `<Icon draw="in">` for icons that appear on their own. Checkmarks (`DrawnMark`) draw on select and un-draw on clear.
3. **The sun and the moon travel.** A light and dark switch is the sky turning, not one shape becoming another: `SwapIcon` carries the new glyph in from the right along an arc as the old one sets to the left, both clipped by the switch's circle. Where the glyph isn't half the switch, set `--vita-orbit-window` to the circle's radius as a share of the glyph.
4. **Static layout never moves.** Nothing glides into place on load or reflow. Lists that gain, lose or reorder items glide them instead (`Stack flip`, chat threads, toast stacks, chips, filtered options).
5. **Controls that come and go keep their slot.** Clear buttons, shortcut hints, counts and batch bars fade and scale, then give their space back smoothly.
6. **The space closes with the item.** A dismissed tag shrinks out of its row (`collapseOut`), gap included, so a search field that fills the row widens with it instead of snapping.
7. **Messages drop in and drop out.** Every field reserves one line for its message; the message slides down, its letters cascade in one after another and its icon draws its path, the exit reverses it, letters staggering downward and the icon un-drawing.
8. **Branches expand.** Tree and disclosure content open and close with `reveal` / `reveal-open`.
9. **Focus settles in.** Focus rings arrive over 400ms, from wide and transparent to tight and solid.
10. **Colour moves as one.** The element that sets a colour transitions it; the text and glyphs inside (labels, letters, icon paths) follow in the same frame instead of each lagging a transition behind, so a button turning red is never red with blue letters.

## Enter & exit

| Use | For |
|---|---|
| `stagger` | A container whose children should enter in sequence (and leave in sequence under `data-leaving`) |
| `animate-enter-*` / `animate-exit-*` | Single elements: surface (popovers, menus), list (dropdowns), slide-up (notifications, toasts), panel (side panels), fade |
| `useExit()` | Play the exit before removing something from the DOM |
| `usePageTransition` | A page change: the page on screen leaves, then the next one enters |
| `Pending` | A region waiting for its content: nothing, then its Skeletons, then the content |

## Gravity

Expressive arrivals are briefly subject to gravity:
- They **fall** in, accelerating.
- They **dip** a hair below their resting place.
- They **settle** back, decelerating.

The lowest point is at 60% of the enter. Exits never bounce; they are productive.

| Arrives with gravity | Token |
|---|---|
| Toast banner: slides in from the edge, with the gravity layer | `animate-banner-in` |
| Capsule: the banner's character, falling in from the top | `animate-island-in` |
| Inline notification | `animate-enter-fall` |
| Field message | `animate-drop-in` |

- **Gravity layer.** `vita-gravity` animates the independent `translate` property, so it stacks on any enter that moves with `transform`. Don't use it on elements positioned with `translate` utilities; build the fall into their keyframes instead.
- **Nothing travels on arrival.** A surface appears where it belongs, on its first frame; it never glides in from a corner or from where it was measured. Floating positions never animate, and size changes glide only once it's on screen. The one journey is *Liquid*'s: an overlay that a button opened starts as that button.
- **What you open shows at once.** Dropdown lists, menus and popovers are visible on the first frame and only settle into place; they never fade in from transparent. Opened by a button, their first frame is the button itself (*Liquid*).
- **Productive UI never bounces.** Dialogs, menus, tooltips, popovers, reflow and page transitions stay straight.

## Durations

| Token | ms | Use |
|---|---|---|
| `duration-fast-01` | 70 | Press, toggle, checkbox tick |
| `duration-fast-02` | 110 | Hover, color, fade |
| `duration-moderate-01` | 150 | Default for every property change |
| `duration-moderate-02` | 240 | Indicators, accordions, toasts, panels |
| `duration-slow-01` | 400 | Modals, number rolls, text reveals |
| `duration-slow-02` | 700 | Background dim, hero moments |
| `duration-expressive` | 480 | The expressive character: gentle start, long graceful settle |

## Easings

- **`ease-productive` (+ `-enter`, `-exit`).** Task-focused changes.
- **`ease-expressive` (+ `-enter`, `-exit`).** Significant moments.
- **`ease-spring`.** Things users touch: switches, the segmented pill, drag and drop.
- **`ease-morph`.** One shape turning into another: a button flowing into its overlay and back (*Liquid*). Gentle at both ends, so the shape never jumps; a brand that sharpens its productive or expressive curves leaves this one alone.

## Choreography

1. **Exit faster than enter.** What leaves takes about half the time of what arrives (`duration-fast-01` or `fast-02` out, on `ease-productive-exit`; `moderate-01` or more in), so the next thing never waits on the last one.
2. **Distance sets duration.**
3. **Origin matters.** Popovers, menus and modals grow out of the button that opened them (*Liquid*); field lists grow from their field; panels slide from their edge.
4. **Stagger, don't swarm.** 35ms between digits or words, at most 6 items in a group.
5. **Leave, then enter, never both.** Two contents that take turns in one place (two pages, two tabs, two app columns) never show at once: the old one has gone before the new one shows.
6. **A frame never stands empty.** A column or panel with nothing to hold folds away while its content leaves, and grows again before new content arrives ([App column](#/patterns/app-column)).
7. **What's already open replays nothing.** Coming back to a tab, a column or a page that was already shown shows it as it was: no entrance, no loader, no stagger.

### Page transition

`usePageTransition` runs it: `leaving` goes on the page's container as `data-leaving`, around a `stagger` that holds the page's major regions; given that container, the hook sets `data-waiting` on it while the new page waits. The header and side nav sit outside it and stay still, so people keep their place.

1. **The old page leaves first.** Its regions sink out in reading order, `duration-fast-02` each and 20ms apart, so the eye lets go of them before anything new arrives.
2. **Nothing in between.** Once the old page has gone, the new one takes its place at the top of the scroll; until then no part of it shows, content drawn late included.
3. **A page still loading waits unseen.** While the new page still shows Skeletons or a waiting `Pending`, it holds at its first frame (`data-waiting`) and rises whole once its content is in, so nobody sees its placeholders rise and then turn into content. The wait ends at 1.5s (`PAGE_WAIT_MS`) whatever is left, so a slow page still shows.
4. **The new page rises in.** Its regions rise 70ms apart, so people read it in the order it arrives.
5. **The latest page wins.** A second change during the leave skips the page in between, so a quick double click never flashes a page nobody asked for.
6. **What counts as a page.** Any change of the address that changes the content beside the navigation, a second path segment included (`/mail/:mailbox/:folder`). A list and its chosen item on one page are one page: choosing an item plays the item's own motion, not a page change.

### Page loading

`Pending` runs it in each region that waits, on the timeline in [Loading](#/patterns/loading).

1. **The frame first.** The page header and everything already known enter with the page, so people see where they are at once.
2. **Nothing for short waits.** For its first 300ms a waiting region shows nothing yet keeps its space, so a fast answer never flashes a placeholder and nothing shifts when it fills.
3. **Placeholders arrive like content.** Its Skeletons, in the content's shape, rise in like the page's other regions, never a spinner or an orb over the whole page.
4. **Content takes their place.** It rises in while the placeholder fades out under it, fast, so the eye stays where it lands.
5. **Content that goes leaves first.** A new query sinks the old content out like a page leaving, then the wait starts again.

### App loading

Before a product's or an app's frame exists, its name stands under a line that only moves forward, once; then the interface arrives left to right: the rail, the app's column, the page's content, the far right last, 70ms apart ([App loading](#/patterns/app-loading)).

> [!NOTE] Reduced motion keeps color and opacity fades but removes movement, morphs and staggers. Feedback still happens.

## Using it

```tsx
import { morph } from "@/components/vita/hooks/use-morph"
import { useLiquid } from "@/components/vita/hooks/use-liquid"
import { usePageTransition } from "@/components/vita/hooks/use-page-transition"
import { AnimatedNumber, AnimatedText } from "@/components/vita/animated"
import { Pending, SkeletonText } from "@/components/vita/loading"

morph(() => setSort(next))            // rows with view-transition-name glide
<PopoverContent>…</PopoverContent>    // opened by its PopoverTrigger, the button flows into it (built in)
const liquefy = useLiquid()           // your own Radix-built overlay: ref={liquefy} on its content
<AnimatedNumber value={runs} />       // 1,284 → 1,302 rolls
<AnimatedText>{status}</AnimatedText> // "Deploying" → "Live" reveals
const [shown, leaving] = usePageTransition(path, { container: main }) // the old page leaves, then the new one enters
<main ref={main} data-leaving={leaving || undefined}><Page path={shown} /></main>
<Pending ready={!!runs} placeholder={<SkeletonText lines={3} />}>{runs && <Runs runs={runs} />}</Pending>
```
