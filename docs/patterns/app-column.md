---
title: App column
summary: An app's own navigation, a column beside the product's side navigation that holds the app's main action and its places. One width at every moment, never empty, and it folds and grows with its rows.
status: experimental
use_when:
  - An app inside a product that has its own places (an inbox's folders, a ticket board's views, Settings' sections)
  - The app's main action, which belongs to the app rather than to one of its pages
avoid_when:
  - The product's areas → Side navigation, the product's own nav
  - Views of one object (Overview · Activity) → Tabs
  - An app of one page → no column, the page alone
related: [side-navigation, ui-shell-left-panel, document-tabs, app-loading, accordion]
---

> [!IMPORTANT] A column is there only while it holds something. It never stands empty, and it never shows two apps' rows at once.

## Anatomy

- **Head.** The app's name, singular (Task, Document, Mail), and its main action beside it: a verb and a noun in sentence case ("New chat", "Create ticket"), or the action's icon alone where the name already says it.
- **Body.** The app's places as rows, each led by its icon or tile, the current one in the neutral selected fill.
- **Level.** A place that holds places of its own opens one level deeper in place, as [Side navigation](#/patterns/side-navigation) does: no head, and its first row is a single ‹ with the group's name, the way back and the title in one.
- **Disclosure row.** A row that opens rows under it in place, with a chevron down when shut and up when open; one open at a time.

## Rules

1. **One width.** Every app's column is as wide as every other's, at every window size and with any number of tabs open, so the page beside it never moves when people change app.
2. **The main action lives in the column.** An app's main action is the head's, never a button on one of its pages, so it is in the same place in every app.
3. **Settings is an app.** It opens with its own column, like any app, and the product's side navigation stays on its main list.
4. **Rows inset as they stand.** A row's leading tile or icon sits as far from the row's start as from its top and bottom: a 24px tile in a 32px row sits 4px in (`sideNavTileInset`).
5. **No borders of its own.** The column is a surface beside the page, not a box: no top, end or foot border.
6. **A level is its back row.** No head above it; the ‹ row is its title.

## Motion

1. **Leaving a place hides its column, quickly.** Going anywhere else (another app, a place with no column, search, a link), the column's rows leave top first, 10ms apart (`duration-fast-01`, `ease-productive-exit`) while the column folds to zero width from its end (`duration-moderate-01`, `ease-productive-exit`), and what stood beside it moves over with it.
2. **It grows before its rows arrive.** The next column opens from zero, from its start (`duration-moderate-02`, `ease-productive-enter`); only once it is fully open do its rows arrive in sequence, 30ms apart, six beats at most, then the content beside it.
3. **A column never stands empty.** With nothing to hold (a place with no column, an app still loading) there is no column at all, not even its frame.
4. **Two open tabs keep it standing.** Switching between two open [Document tabs](#/components/document-tabs) that both show a column, the column keeps its width: only its content swaps, the old rows leaving quickly and the new tab's arriving. Two tabs on the same app and level swap only the page, and the selected row slides to the new tab's place.
5. **Pages inside one place keep it.** Moving between pages of one app, the column stays as it is and only the page changes ([Motion](#/foundations/motion), Page transition).
6. **What's already open replays nothing.** Bringing back a tab whose column was already shown shows it as it was.
7. **Reduced motion.** Nothing folds or grows: the old rows fade out, then the new column fades in with its rows.

## States

- **Rows.** Rest, hover (`bg-hover`), keyboard focus (inset ring) and current (the neutral selected fill, medium weight taken at once).
- **Main action.** The Button's states; under a finger it keeps its label.
- **Disclosure row.** Shut (chevron down) and open (chevron up), the chevron turning with a transition.

## Don't

- **An empty column.** A column waiting for its app's rows, or one left standing for a place without any, says something is missing.
- **Two apps' rows at once.** The old rows have left before the new ones arrive.
- **A column that changes width between apps.** The page beside it jumps.
- **Settings as a level of the side navigation.** It's an app.
- **The main action on a page.** It moves when the page changes.
