---
title: Drag and drop
summary: People carry a resource (a record, a thread, a file, a rate) to the place that needs it. Only the places that take it light up, each saying what the drop does, and every drop is also a Send to menu action.
status: experimental
import: "import { DragSource, useDragResource, dragSourceClass, DropZone, SendToMenu, useDropActions, sendTo, DragChip, RESOURCE_TYPE, type DragResource, type DropAction } from \"@/components/vita/drag-and-drop\""
use_when:
  - Using a thing somewhere else on screen (quote a rate in a reply, attach a file to a ticket, add a source to an agent)
  - Moving a thing between regions or windows of the product (a thread to a folder, a record to a split view)
avoid_when:
  - Files from the desktop → File uploader
  - Reordering a list → move rows with the keyboard and let them glide (FLIP)
  - Moving text → the Selection toolbar's Cut and Paste
  - One action on many selected rows → Bulk actions
related: [file-uploader, menu, notification, common-actions]
---

> [!IMPORTANT] People carry a thing, never loose text. The drop is an action on that thing, so it says in words what it will do before anyone lets go.

## Anatomy

- **Source.** Any row or card that stands for one resource. It keeps its place while carried, faded and outlined, so people see where it came from.
- **Chip.** The kind's glyph and the thing's name follow the pointer, tilted a little as if held.
- **Zone.** A place that takes the drag. It wraps what is already there (a draft, an agent, a folder) and tags its edge with what the drop does, or it exists only during the drag (a bar over a panel's foot).
- **Send to.** The same drops, listed in the row's menu.
- **Toast.** Vita's own: what happened, the thing's name, and Undo.

## Rules

1. **Carry a resource.** A drag holds a typed resource (kind, id, name), so every zone knows what it gets and the toast can name it.
2. **Only zones that take it light up.** At pick-up, each zone that accepts the kind outlines itself and says what the drop does ("Link it in your reply"); the rest stay as they are, so nothing on the page competes.
3. **Say the result, not the gesture.** A zone's words are a verb phrase about the thing ("Quote this rate in your reply"), never "Drop here".
4. **Drop, then undo.** The drop runs at once and the toast offers Undo for 8 seconds, instead of asking "Are you sure?" first.
5. **Every zone is a menu action.** `SendToMenu` in the row's overflow menu lists each place on the page that takes the resource, by name ("Reply", "Support triage"). Keyboard, touch and screen-reader users get the same drops; this is required, not a fallback.
6. **Static layout never moves.** A zone that exists only during the drag floats over its region; it never pushes the content.
7. **Outside the product, a link.** A resource with an `href` carries it, so a drop into another app gives a link to the thing. A text field in the product never takes a resource as text.

## The Send to menu

- **One helper, every zone.** Zones register themselves while they're on the page; `SendToMenu` reads them, so a new zone is in the menu without more code.
- **Places off screen too.** Pass `actions` for places that aren't zones right now (another tab, a teammate).
- **Same drop, same toast.** Choosing an item runs `sendTo`, exactly what a drop runs.
- **Context menus.** `useDropActions(kind)` gives the list for a `ContextMenu` or your own UI. On touch, keep Send to in the ⋮ menu: a long press on a draggable row lifts it.

## Between regions and windows

- **Its own MIME type.** The resource travels as JSON under `RESOURCE_TYPE`, with its kind as a second, empty type, because a drag's data is unreadable until the drop but its types are not.
- **Zones in another window light up too.** A drag from a second window of the product shows the same zones and drops the same way.
- **Separate React roots share one store,** so a drag from the inbox lands in the split view next to it.

## States

- **Source.** A grab cursor at rest, grabbing while held. Lifted, it fades back and takes a dashed outline (150ms, spring).
- **Chip.** It springs in from small and blurred (`animate-chip-in`), then follows the pointer without gliding. It waits, hidden, while the pointer is outside the window.
- **Zone, ready.** The dashed outline and a faint primary wash ease in around the content, and its tag scales up into view.
- **Zone, over.** The outline closes in and turns solid primary, the wash deepens and the tag fills. The browser shows a copy cursor; anywhere that doesn't take it shows not-allowed.
- **Drop.** The chip shrinks away where it was let go, the zone settles back and the toast arrives.
- **Put back.** Let go anywhere else (or Escape), and the chip glides back to the source and fades.

> [!NOTE] Reduced motion keeps the fades and drops the movement: no spring, no glide back.

## Touch

- **Hold, then slide.** A finger holds a source for 300ms to lift it, then slides; lifting over a zone drops. A swipe that moves at once is a scroll.
- **The page holds still while carrying,** and the row's tap doesn't fire after a lift.
- **The menu stays the quick path.** Send to is one tap away in every row.

## Accessibility

- **Announced in words.** A polite live region says what was picked up and how many places take it, which zone is under the pointer, and when it's put back.
- **The menu is the keyboard path.** Rows keep their own focus and actions; nothing about a drop needs a pointer.
- **Zones that are absent are absent.** A zone that exists only during the drag is hidden from screen readers and focus until it shows.

## Using it

```tsx
import { DragSource, DropZone, SendToMenu, type DropAction } from "@/components/vita/drag-and-drop"

const linkInReply: DropAction = {
  id: "reply-link",
  accepts: ["knowledge-source", "run"],
  label: "Link it in your reply",
  destination: "Reply",
  done: "Linked in your reply",
  icon: Link,
  onDrop: (r) => { addLink(r); return () => removeLink(r) }, // return an Undo
}

<DragSource resource={{ kind: "run", id: "4821", label: "Run 4821", href }} icon={Activity}>
  <Row>… <OverflowMenu><SendToMenu resource={run} /></OverflowMenu></Row>
</DragSource>

<DropZone action={linkInReply}><Draft /></DropZone>
```

For a table row or a list row you render yourself, use the hook: spread `sourceProps`, add `dragSourceClass`, and render `chip` once beside it.

## Don't

- **Drag loose text.** A dragged sentence has no kind, no name in the toast and no Undo; carry the record it came from.
- **Light up every zone.** A zone that can't take the drag and still glows teaches people to aim at it for nothing.
- **"Drop here".** The words say what the drop does, so people decide before they let go.
- **A drop with no menu path.** Keyboard, touch and screen-reader users would have no way to do it.
- **Confirm before the drop.** Run it and offer Undo.
