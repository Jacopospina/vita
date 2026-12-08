---
title: Counter
summary: How many are waiting, like things left to do or unread messages, as a number in a pill at the end of a row or a tab. Three sizes.
status: experimental
import: "import { Counter } from \"@/components/vita/counter\"\n\n<Counter value={3} label=\"left\" tone=\"error\" size=\"sm\" />"
use_when:
  - Things left to do in a checklist, like finishing setup
  - Unread or new items behind a row or a tab
avoid_when:
  - A word, a status or a category → Tag
  - Something new, with no number worth reading → the header action's badge
  - A total in a heading or on a button → nothing
related: [tag, tabs, side-navigation, ui-shell-left-panel]
---

## Sizes

| Size | Height | Where |
|---|---|---|
| `sm` | 16px | Beside a chevron or an icon |
| `md` | 20px | Rows and tabs |
| `lg` | 24px | Beside a title |

## Tones

| Tone | Says |
|---|---|
| `neutral` | How many, and nothing more |
| `brand` | New since they last looked |
| `error` | Needs doing, like the steps left in setup |

## Rules

1. **A number, never a word.** "3", not "3 new". The word goes to screen readers through `label`.
2. **Red means it needs them.** Things left to do, or that failed. New is brand; a plain count is neutral.
3. **At the end, before the chevron.** In a row it follows the label, a small gap before ›.
4. **It stops at 99+.** Above `max` (99 unless set) it shows the cap and a plus, and screen readers still hear the real number.
5. **At zero it folds away.** With nothing waiting, it shrinks sideways and fades.

## Motion

- **Numbers roll.** A new value turns digit by digit, like every number in Vita.
- **Zero folds away.** It shrinks and fades while its width closes (`reveal-x`), and opens the same way.

## States

- **Read-only.** It has no states of its own: hover, focus and current belong to its row.

## Accessibility

- **One phrase.** Screen readers hear the number with its `label` ("3 left"); the drawn digits are hidden from them.
- **Not colour alone.** The number says how many, and the tone only adds how soon.
- **Contrast.** White on the red is about 3.5:1 (3.4:1 in dark) and on the blue about 4:1, as on a Button: enough for a number taken in at a glance, short of AA's 4.5:1 for reading text. With increased contrast on, the red deepens to 5.4:1.

## Example

```tsx
<SideNavigation
  sections={[{ items: [
    { id: "setup", label: "Finish setting up", badge: <Counter value={todo.length} label="left" tone="error" size="sm" />, items: todo },
  ] }]}
/>
```
