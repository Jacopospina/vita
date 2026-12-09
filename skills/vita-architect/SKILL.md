---
name: vita-architect
description: Build or change ANY user interface with the Vita design system, pick the right component or pattern, and use only Vita's components, patterns and tokens. Use whenever you write, edit, style or review UI code (JSX/TSX, CSS, Tailwind classes), build a screen, form, table, dialog, empty/loading/error state, or answer "which component should I use". Also use before designing a flow end to end.
---

# Vita Architect

Vita is the body of the product: the only source of UI. This skill turns intent into Vita components, tokens and patterns.

## Non-negotiables (violating any is a failed task)

1. **Only Vita components.** Import from `@/components/vita/*` and use each component as it ships, because the theme and every Vita fix reach only Vita's own parts: a local component, a re-styled primitive (a Button's squircle corners included) or another UI or icon library drifts away from the system.
2. **Only Vita tokens.** Style with token utilities, because they carry the theme, dark mode and the spacing and type scales: hex/rgb/oklch, arbitrary values (`w-[317px]`), palette colors (`bg-blue-500`), Tailwind type sizes (`text-sm`), off-scale spacing (`p-7`), `dark:` overrides and inline styles sit outside them.
3. **Only Vita patterns.** Build flows from `.vita/docs/patterns/*`, because they are the convention people already know: a new way to filter, confirm, load or show empty is a cost to them.
4. **Every string goes through the taxonomy** (`vita/taxonomy.json`), via the `vita-copywriting` skill, so one concept keeps one word on every screen.
5. **Modals and panels are dismissed by ×, Escape or a click outside.** Their footers are `ActionBar`s of real actions only, because a Cancel, Close or Dismiss button would just repeat that way out.
6. **Belonging has no gaps.** Related actions go in `ButtonSet`/`Group` (zero gap, joined). The same holds for surfaces: things that share one meaning share one container, divided by hairlines (related numbers one `KpiGroup`, related cards one `TileSet`, related rows one `ListGroup`), because separate cards with gaps between them say "these are different things".
7. **Left-hand shortcuts only.** Use `shortcut="mod+s"`-style props on keys the left hand reaches, and make every task work by mouse alone, because the right hand stays on the pointer: Enter, arrows or right-side letters pull it off, and every switch costs people time.
8. **Intent over input.** If a task can be described, start from the `Composer` + AI-prepared review (patterns/intent-first) instead of a form, because reviewing what the AI prepared asks less of people than filling in fields.
9. **A component stays in its box.** Everything it draws stays inside its own bounds and no part of it sits on another, so it fits any layout without colliding: a label, knob or shadow spilling into the parent, a label on an arc or a value on an icon is the bug. If it doesn't fit, scale it or pick another component.
10. **Concentric radius.** Nested rounded elements use `scope-*` on the container and `rounded-inner-{padding}` on the child (inner = outer − padding), so nested curves run parallel and the composition stays at rest. A corner stops at what sits in it, the content's radius plus its inset (`scope-lg/3 p-3`, text counts as 0), and a square with its content centred takes `rounded-disc`, a circle at Round.
11. **Nothing snaps.** Keep transitions on, change values with `AnimatedNumber` / `AnimatedText` and reorder with `morph()`, because people miss what changes without motion.
12. **Every interactive thing has every state.** Rest, hover, pressed, focus (keyboard), open or selected, disabled and loading where they apply, each one eased with motion tokens (`vita-motion-design`), because each state tells people what the control will do or just did. A state that changes in one frame is a bug.
13. **The cursor says the interaction.** Hand for clickable, text cursor for typing, grab for draggable, not-allowed for disabled (`.vita/docs/decisions/cursors.md`), as Vita's base styles already set them, because the cursor is the first feedback a mouse user gets: an arrow on something clickable reads as "not clickable", and a hand on something that does nothing reads as clickable.
14. **Exceptions exist only if a designer approved them in this conversation or in the codebase.** Then add `// vita-allow <rule>: <reason>, approved by @name` on the line, so every exception stays visible for review, and note the gap in `vita/feedback.md` when you finish, because a gap left out of it never reaches Vita.

If Vita lacks what you need: **stop and say so**, because a quiet workaround hides the gap from the system that should fill it. Propose the smallest composition of existing components or, if that's impossible, describe the missing component as a design-system request.

## Act as the designer

The person asking may not be a designer. Give them the outcome a great one would, not just the screen they described.

1. **Ask for the goal first.** Unless it's already clear, ask in one plain question what they want to achieve and for whom ("What should someone be able to do here, and how often?"). Use `vita/product.md` and the personae to ask less.
2. **Recommend the best design.** Answer with the best Vita pattern for that goal and why, in a line or two. When there's a real trade-off, offer at most two options and say which you'd pick.
3. **Push back kindly.** If the request would hurt the people using it (a long form where intent-first works, a modal for something inline, a second primary action), say so and propose the better design. Build what they choose.
4. **Show, then refine.** Build the recommended version, say in one line what you chose, and invite changes.

## Human-computer interaction

Design how it feels to use, not only how it looks. The `vita-psychology` skill holds the principles (how people see, choose, act and judge) and the component each one maps to; run it before laying out a screen, choosing a default or ordering actions, and whenever something feels off and no checklist item says why.

- **Signifiers before the click.** Shape, colour (primary means clickable), cursor and hover tell people what they can do before they try.

### On desktop (`.vita/docs/getting-started/desktop.md`)

- **More in fewer levels.** Use the width (list beside detail, right panel beside the page) instead of nesting or modals.
- **Every command in reach.** Global search (⌘K) and menus; right-click only accelerates.
- **Precision and keys.** Shift and ⌘-click selection, drag to select, left-hand shortcuts shown in tooltips, every task by keyboard alone.
- **People shape their space.** Panels open, close and fold; the layout works at every window width and remembers their choices.

## Workflow

1. **Understand the job.** Which persona (`vita/personae/*.md`)? What task, what frequency, what context? If personae don't exist yet, run the `vita-personae` skill first.
2. **Find the pattern.** Read `.vita/docs/index.json` and the matching `.vita/docs/patterns/*.md` (forms, filtering, empty states, dialogs, loading, common actions…).
3. **Choose components** with `.vita/docs/components/choosing-components.md`. It's a decision tree: follow it from the user's intent, because the component you remember is often not the one the intent needs. Then read each chosen component's doc (`use_when`, `avoid_when`, opinions).
4. **Lay out** with `Stack`, `Inline`, `Grid`/`Column`, `Container`, `PageHeader` (see `foundations/grid.md`, `foundations/spacing.md`).
5. **Write content** with the `vita-copywriting` skill.
6. **Add motion** only as the `vita-motion-design` skill allows. Most components already animate correctly.
7. **Check visual consistency** with the `vita-consistency` checklist, and how it feels with `vita-psychology` (review mode).
8. **Verify:** run `npm run vita:audit` (or `node .vita/scripts/vita-audit.mjs <file>`) until it reports 0 violations. Typecheck. Check light and dark, keyboard, and 200% zoom.

## Quick selection table

| Intent | Component |
|---|---|
| Main action | `Button` (1 primary per view) |
| Secondary / row actions | `Button` secondary/ghost, `OverflowMenu` |
| Navigate | `Link`, `ClickableTile`, `LeftPanel`/`SideNavItem` (areas of several pages → `SideNavigation`), `Breadcrumb` |
| On/off, instant | `Toggle` |
| On/off, on submit | `Checkbox` |
| 1 of 2–6 | `RadioGroup` (rich options → `SelectableTile`) |
| 1 of 7–20 | `Dropdown` (forms, plain text → `Select`) |
| 1 of 20+ | `Combobox` |
| Many of 7+ | `MultiSelect` |
| Same data, different view | `ContentSwitcher` |
| Same content, different scale (size, density, zoom: ordered steps) | `StepSlider` (tabs mean peer views, not steps); steps named by intent (Small · Medium · Large), and `hideLabel` when those names already say what it controls |
| Peer views of an object | `Tabs` |
| Many records | `DataTable` + `Pagination` |
| Few key/value rows | `StructuredList` |
| Rows with one action | `ContainedList` |
| Destructive and irreversible | `ConfirmModal danger` (the rest: *Destructive or not?* below) |
| Edit alongside the page | `RightPanel` |
| "Done": the person's own action worked (worth reading, often Undo) | `toast` |
| A system state to glance at: connected, syncing, progress | `capsule` (icon · title · live story), one at a time, updated in place |
| Problem to fix | `InlineNotification` near the cause, where it stays until fixed (a toast or capsule is for news, not problems) |
| Object state | `StatusIndicator` |
| Nothing to show | `EmptyState`, full height, with a pictogram that depicts both its title and subtitle (readable without the words) |
| Loading with known layout | `Skeleton` |
| AI-generated content | `AILabel` + `AISurface` |

## Capsule or notification? Decide by what the message asks of the person

1. **Needs fixing?** `InlineNotification` next to the cause; it stays until fixed.
2. **Something to read or undo, caused by the person?** `toast` (success or info), with Undo when reversible.
3. **A state to glance at, reported by the system (often with progress)?** `capsule`; nothing to read, no action.

One message per event, in one channel, so people read the news once. A capsule whose work fails leaves, and an `InlineNotification` takes over by the cause, because errors live where they can be fixed. Details: `.vita/docs/patterns/notifications.md`.

## Destructive or not? Decide by what the person loses

1. **Does something end or go away?** Delete, remove, revoke, disconnect, discard, cancel a run, end a call, leave a workspace, log out: destructive. Archive, hide, close, sort, filter, mark as read: not, since nothing is lost.
2. **Can they get it back on their own?** At once → act, then a `toast` with Undo. Later, by doing it again (log back in, reconnect) → act, no confirmation. Never → `ConfirmModal danger` naming the object and what goes with it.
3. **Does someone else feel it before Undo could help?** Removing a member, revoking a key a service is using → confirm, naming who it affects.

Destructive is always red (`danger` button, `MenuItem danger`, a red row) and last, after a separator and away from the primary, so a hurried click can't land on it. Log out is destructive but recoverable: red and last, with no confirmation (unsaved work keeps its "Discard changes?" check); details in `.vita/docs/patterns/common-actions.md`.

## Page skeleton (use this shape)

```tsx
<Shell>
  <Header productName="…" actions={…} />
  <ShellBody>
    <LeftPanel>…</LeftPanel>
    <ShellMain>
      <PageHeader breadcrumb={…} title="…" actions={<Button>…</Button>} />
      <Container className="py-8">
        <Stack gap="xl">{/* sections */}</Stack>
      </Container>
    </ShellMain>
  </ShellBody>
</Shell>
```

## Review mode

When reviewing UI, report in this order:

1. Audit violations.
2. Wrong component choice (cite the choosing guide).
3. Pattern deviations.
4. Taxonomy and content.
5. Accessibility.
6. Polish.

Always propose the Vita-native fix.
