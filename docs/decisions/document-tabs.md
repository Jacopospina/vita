---
title: Tabs and document tabs
summary: Tabs switch peer views of one object; DocumentTabs hold the set of things a person has open. Areas of the product stay in the side navigation.
status: accepted
date: 2026-12-21
decided_by: Jacopo
related: [tabs, document-tabs, new-tab, side-navigation, components-and-patterns]
---

## Decision

- **Tabs: peer views of one object.** Overview · Activity · Settings. The product sets them, there are 2 to 6, and they never close.
- **DocumentTabs: the things a person has open.** A thread, a file, a run. The person opens, closes and orders them; there can be many.
- **Side navigation: the product's areas.** Inbox, Agents, Settings are places, not things, so they never become tabs.
- **One strip, one sheet.** DocumentTabs sit on top of the content they switch, the front tab cut from the sheet; they never float above a card or a page.
- **A blank tab is a launcher.** ⌘T opens [New tab](#/patterns/new-tab): one field and the things people open most.

## Why

- **AI products open many things at once.** A run working in one tab, the thread it answers in another, a file beside them: people switch between them all day, and the side navigation can't hold that set.
- **The old rule sent objects to the side nav.** It holds for areas, but open things are the person's own set, short-lived and ordered by them, which a nav can't carry.
- **Two components, two meanings.** The same shape for views and for open things would teach people that a view can be closed, or that a thread can't.

## Rejected, avoid

- **A `closable` variant of Tabs.** Views of one object are never closed; a flag would blur the meaning agents pick by.
- **Open things in the side navigation.** The nav is the product's map; a list of open threads in it changes every minute and pushes the areas out of reach.
- **Apps as document tabs.** An app is a place. Its things open as tabs; the app itself is in the nav and on the new tab.

## Revisit when

- **People split the sheet** and need tabs in each half (a tab moves between two strips).
- **Open tabs outlive the session** and need restoring, grouping or pinning.
