---
title: New tab
summary: What a blank document tab holds. One focused field to open anything in this tab, the apps, and the things opened lately, so ⌘T and a few letters reach anything.
status: experimental
import: "import { NewTab } from \"@/components/vita/blocks/new-tab\""
use_when:
  - A blank tab in DocumentTabs, opened with + or ⌘T, or left when the last tab closes
avoid_when:
  - Finding anything from anywhere, over the page → GlobalSearch
  - Searching one list on a page → Search
  - A product's home or dashboard → a page of its own
related: [document-tabs, search, list-item, icon-placeholder, empty-states, global-search]
---

## Anatomy

- **Open in this tab.** A large `Search`, focused when the tab opens. Its placeholder is an example: "An app, a file or a thread".
- **Apps.** Every app as its icon in a large tile and its name, four to a row (three on a phone).
- **Recent.** The things opened lately as `ListItem` rows: the thing's name, then its app and where it lives ("Inbox · Support").
- **Nothing found.** An `EmptyState` that names the words and says what Enter will do.

## The pattern

1. **Type at once.** The field has focus, so the left hand that pressed ⌘T keeps typing; nothing waits for the mouse.
2. **Typing narrows in place.** Apps and recent things that don't match fold away; what stays is what Enter opens.
3. **Enter opens the top match,** an app before a recent thing. Words that open nothing go to `onSearch`, the product's search or an agent.
4. **It opens here.** Whatever is picked replaces the blank tab, keeping its place in the row.
5. **Recognition, not recall.** Apps and recent things are on screen before a letter is typed, so most tabs open with one click.
6. **Esc clears the field** and leaves it, like every Search.

## Motion

- **The page rises in,** field first, then apps, then recent (`stagger`), whenever a new tab opens.
- **Sections fold.** A section with no matches closes its height (`reveal`) and opens again as the query widens; the apps that stay glide to their new places (`useFlip`).

## Don't

- **A blank sheet.** An empty tab with nothing to pick makes people recall where things are; show the apps and the recent things.
- **A results page.** Matches narrow in place; a separate page of results is a second step for the same answer.
- **Opening in another tab.** The blank tab is where the thing goes, so the row never fills with empty tabs.

## Using it

```tsx
<DocumentTabs tabs={tabs} value={front} onValueChange={setFront} onClose={close} onNew={openNew}>
  {isBlank(front) ? (
    <NewTab
      apps={apps.map((a) => ({ ...a, onOpen: () => openHere(front, a) }))}
      recents={recents.map((r) => ({ ...r, onOpen: () => openHere(front, r) }))}
      onSearch={(q) => openHere(front, searchFor(q))}
    />
  ) : (
    <ThingPage id={front} />
  )}
</DocumentTabs>
```
