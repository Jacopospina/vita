---
title: Document tabs
summary: The things a person has open, a thread, a file, a run, as tabs over one content sheet, like a browser. The front tab is cut from the sheet, so tab and sheet read as one object.
status: experimental
import: "import { DocumentTabs } from \"@/components/vita/document-tabs\"\n\n<DocumentTabs tabs={tabs} value={front} onValueChange={setFront} onClose={close} onNew={openNew} onReorder={reorder}>{page}</DocumentTabs>"
use_when:
  - Several things open at once that people switch between (threads, files, runs, agents)
  - A workspace where people open, close and rearrange what they work on themselves
avoid_when:
  - Peer views of one object (Overview · Activity · Settings) → Tabs
  - Moving between the product's areas (Inbox, Agents, Settings) → side navigation
  - One thing at a time, opened from a list → the list and its page, no tabs
  - Steps the user completes in order → ProgressIndicator
related: [tabs, new-tab, side-navigation, app-column, status-indicators, icon-placeholder, menu]
---

> [!NOTE] Tabs switch views of one object; document tabs hold the set of things a person has open. See [Tabs and document tabs](#/decisions/document-tabs) for where the line sits.

## Anatomy

- **Tab.** The app's icon in a small tile, the thing's title, a status glyph while it works, and × at the end. Every tab is the same box, as tall as the front one, and the tabs touch.
- **×.** A square as tall as the tab, flush with its end, its corners the tab's own; the title stops where it starts.
- **Front tab.** It takes the sheet's colour and opens its bottom edge into it, with flared corners: one object, never a tab floating over a card.
- **New tab.** + after the last tab (⌘T) opens a blank tab that holds the [New tab](#/patterns/new-tab) pattern.
- **All open tabs.** When the row overflows, a count at the end opens the list of every tab, the front one checked.
- **Actions.** Icon buttons at the strip's end, for the whole sheet (split the view, share).

## Rules

1. **Open things, not places.** A tab is something the person opened and can close. Areas of the product stay in the side navigation.
2. **The title is the thing's own name.** A thread's subject, a file name, a run; the icon says which app it belongs to.
3. **Never an empty strip.** Closing the last tab opens a new tab, ready to type into.
4. **Closing brings the right neighbour forward,** or the left one at the end, as browsers do.
5. **Tabs shrink, then scroll.** Each tab is 208px and gives way down to 120px; past that the row scrolls sideways and the count appears.
6. **Status in the tab, words to the reader.** A running or waiting thing shows its status glyph after the title; the word joins the tab's name for screen readers and its tooltip.
7. **One strip per window owns the shortcuts.** Pass `shortcuts={false}` to any other.
8. **One box in every state.** Coming forward, hovering or working changes a tab's fill, border and weight, never its size or place, so the strip never shifts under the pointer.
9. **× fills its corner.** Its target is the tab's full height, so it is as easy to hit as the tab itself.

## Keyboard

| Keys | Action |
|---|---|
| `⌘T` / `Ctrl+T` | New tab |
| `⌘W` / `Ctrl+W` | Close the front tab |
| `⌘1` to `⌘5` | Bring the first five tabs forward |
| `←` `→` | Move between tabs (each comes forward as it takes focus) |
| `Shift` + `←` `→` | Move the focused tab one place |

> [!WARNING] In a browser tab the browser keeps ⌘T and ⌘W for itself; an installed app gets them. Shortcuts stop at ⌘5 because 6 to 9 sit under the right hand.

## Motion

- **A new tab grows from nothing** while its neighbours make room (240ms, `ease-productive`).
- **A closed tab fades and closes its space** (`collapseOut`, 220ms), and its neighbour rises to the front at the same time.
- **The front tab joins the sheet.** Colour, border and the flares change together on the default transition; its box stays put, and its weight changes at once.
- **Dragging is direct.** The held tab follows the pointer with no lag; the others slide aside on the spring, and on release it glides into its slot (`duration-fast-02`, `ease-spring`). A keyboard move glides every tab from where it was.
- **The count fades and gives back its width** (`reveal-x`) as the row stops overflowing.
- **Two tabs of one app share one column.** Switching between two tabs of the same app keeps the [App column](#/patterns/app-column) exactly as it stands: no fold, no grow, no rows arriving again. Only the selection slides to the new tab's row and the page changes.
- **Reduced motion.** Nothing grows, shrinks or slides: tabs appear and leave, and colour still fades.

## States

- **Tab.** Rest (muted title), hover (`bg-hover`, × shows), keyboard focus (inset ring, × shows), front (sheet colour, medium weight, × shows), held (lifted above the row, grabbing cursor), leaving (fading, its space closing).
- **×.** A square as tall as the tab. Hidden at rest on quiet tabs; on hover `bg-hover`, pressed `bg-active`. Always shown under a finger.
- **+ and the count.** The IconButton and Button states; the count's chevron turns up while its menu is open.

## Touch

- **× is always shown** under a finger (`pointer-coarse:`), since hover never comes.
- **Hold, then slide** to move a tab; a swipe that moves at once pans the row instead (`touch-pan-y`).

## Accessibility

- **A tablist.** Tabs are `role="tab"` with one tab stop; arrows move between them and the panel is labelled by the front tab.
- **× is not a second control inside the tab.** A button within a tab is nested interactive content, so × is for the pointer; keyboards close with ⌘W and screen readers hear the shortcut.
- **Moves are announced:** "Escalation rules.md, 2 of 4".

## Example

```tsx
const [tabs, setTabs] = useState(openThings)
const [front, setFront] = useState(openThings[0].id)

<DocumentTabs
  tabs={tabs}
  value={front}
  onValueChange={setFront}
  onClose={(id) => setTabs((t) => t.filter((x) => x.id !== id))}
  onNew={() => { const tab = blankTab(); setTabs((t) => [...t, tab]); setFront(tab.id) }}
  onReorder={(ids) => setTabs((t) => ids.flatMap((id) => t.filter((x) => x.id === id)))}
>
  {front.startsWith("new") ? <NewTab apps={apps} recents={recents} /> : <ThingPage id={front} />}
</DocumentTabs>
```
