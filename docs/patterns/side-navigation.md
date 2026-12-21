---
title: Side navigation
summary: A side nav that goes one level deeper in place. A group slides in its pages and opens the first, its top row slides back, and the account menu sits at the foot.
status: experimental
import: "import { SideNavigation } from \"@/components/vita/blocks/side-navigation\""
use_when:
  - Areas that each hold several pages (Agents, Knowledge), more than one list can carry
  - The account belongs with the navigation, at the foot of the left panel
avoid_when:
  - Every area is one page → SideNavItem rows in LeftPanel
  - Two groups people use side by side all day → SideNavMenu, both open at once
  - The rail → SideNavMenu, since a level needs its labels
  - Settings → an app with its own column ([App column](#/patterns/app-column)), never a level here
  - An app's own pages beside the product's navigation → App column
related: [ui-shell-left-panel, app-column, global-header, popover, content-switcher, avatar, icon-placeholder, counter]
---

## Anatomy

- **Main list.** Sections of rows, each led by its icon in a small tile, as in a phone's settings. A link goes to its page; a group ends in › and opens its level and its first page.
- **A row without an icon.** It stands in a section of its own, like Finish setting up, so the tiled rows' labels still line up.
- **Level.** One group's pages and nothing else. Its top row is a single ‹ and the group's name: the way back and the title in one. The back row hugs its words, so its hover and press reach only as far as ‹ and the name, never across the nav.
- **Account.** Avatar and name at the foot, under a hairline where the list stops scrolling. It opens the account menu above it, as wide as the row.

## The pattern

1. **Deeper in place.** Opening a group slides the main list out to the left and the group's pages in from the right. Back reverses it.
2. **Opens where you are.** The level that holds the current page is the one shown, on load and whenever the page changes.
3. **A group opens its first page.** A group isn't a page of its own, so its row is never marked: the page it opens is. When that page is already open, the group only opens its level.
4. **Focus follows.** Opening a group moves focus to its back row; back returns it to the group row. A level out of view is inert.
5. **A group of one is a link.** One page doesn't earn a level: it shows as a link, under the group's name. A group with none doesn't show.
6. **A checklist counts what's left.** A group of things to do, like finishing setup, shows how many remain in a red `Counter` at the end of its row. Each page leaves once it's done, and the group leaves with the last.
7. **The account menu.** The email, Account, the theme switcher (Auto, Light, Dark), then Log out after a separator. A theme applies at once and the menu stays open, so people can compare.
8. **A popover, not a Menu.** It holds a page, a setting and an action, and the switcher needs Tab and the arrow keys, which a Menu takes over.
9. **Log out is destructive.** The session ends, so it is red and last. It doesn't confirm: logging back in restores everything saved, and unsaved work keeps its "Discard changes?" check.
10. **On a phone,** the nav is the menu sheet: it closes when a link or a group opens a page, never on the back row.

## Motion

- **The levels push.** The arriving level slides a quarter of its width into place (`duration-moderate-02`, `ease-expressive`); the leaving one slides back toward its side (`ease-productive-exit`).
- **Rows leave first,** top first, 10ms apart and fast (`duration-fast-01`, `ease-productive-exit`), so two lists never mix.
- **Then rows arrive in sequence.** Each follows the row above by 30ms, once the old list has cleared (`fast-02`). They fade in and travel 8px (`duration-moderate-01`, `ease-expressive`).
- **Six beats at most.** The sixth row and every row after it share the sixth beat, so a long list never keeps people waiting.
- **Two tabs of one app keep it.** Switching between two [Document tabs](#/components/document-tabs) of the same app changes no level and replays no rows: the selected fill slides from the old tab's row to the new one, as it does between pages of one tab.
- **A reload doesn't replay it.** At page load the nav is simply in place; only a level change moves rows.
- **Chevrons lean where they lead.** On hover, › moves a hair right and ‹ a hair left (`duration-fast-02`).
- **Reduced motion.** Nothing slides: the old rows fade out, then the new ones fade in together.

## States

- **Rows.** Rest, hover (`bg-hover`), keyboard focus (inset ring) and current (`bg-active`, medium weight, taken at once: weight never animates).
- **Group row.** Rest, hover and keyboard focus only, never current: it opens pages rather than being one.
- **Account row.** Rest, hover, keyboard focus, and `bg-active` while its menu is open.
- **Log out.** Red at rest; solid red with white text on hover, and a red focus ring.

## Rules

1. **Two levels at most.** A level holds pages, never another group.
2. **The account lives in one place.** With it at the foot of the nav, the header drops its account action.
3. **Labels match page titles.** Order the main list by use, Settings last.
4. **Settings is an app, not a level.** It holds many pages people search and move between, so it opens with its own column beside the page, as any app does, and the side navigation stays on its main list ([App column](#/patterns/app-column)).

## Using it

```tsx
<LeftPanel>
  <SideNavigation
    sections={[
      { items: [{ id: "setup", label: "Finish setting up", badge: <Counter value={todo.length} label="left" tone="error" size="sm" />, items: todo }] },
      { items: [
        { id: "dashboard", label: "Dashboard", href: "/", icon: Dashboard },
        { id: "knowledge", label: "Knowledge", icon: Document, items: [
          { id: "sources", label: "Sources", href: "/knowledge" },
          { id: "collections", label: "Collections", href: "/knowledge/collections" },
        ] },
        { id: "settings", label: "Settings", href: "/settings", icon: Settings },
      ] },
    ]}
    current={pageId}
    onNavigate={(link) => router.push(link.href)}
    account={{ name: user.name, email: user.email }}
    theme={theme}
    onThemeChange={setTheme}
    onAccount={() => router.push("/account")}
    onLogOut={logOut}
  />
</LeftPanel>
```

## Don't

- **The product's name at the top of the nav.** The header already says it.
- **A heading above the back row.** The back row is the level's title.
- **A double chevron on the back row.** One ‹ is the way back; ‹‹ reads as a jump to the start.
- **Settings as a level.** It's an app with its own column.
- **Indented pages in a level.** They line up with the back row, as rows do on the main list.
- **Bare icons on the main list.** Each sits in its tile, so every label starts at the same line.
- **Calls to action in the account menu** (Upgrade, Invite). They belong to pages.
