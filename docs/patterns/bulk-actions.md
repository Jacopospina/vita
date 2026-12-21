---
title: Bulk actions
summary: A bar that rises at the bottom of a list once rows are selected, with the count, Select all, up to four actions and Esc to clear. After an action it leaves, and a toast offers Undo.
status: experimental
import: "import { BulkActions, type BulkAction } from \"@/components/vita/blocks/bulk-actions\"\nimport { useRowSelection } from \"@/components/vita/hooks/use-row-selection\""
use_when:
  - Lists, threads, files or cards where people act on several items at once (archive, assign, move, delete)
  - The same few actions apply to every selected item
avoid_when:
  - A DataTable → its own batch bar, which morphs from the table's toolbar
  - One item at a time → the row's OverflowMenu
  - Acting on selected text → Selection toolbar
  - No action works on several items → rows that aren't selectable
related: [data-table, list-items, checkbox, menu, notification, selection-toolbar]
---

> [!IMPORTANT] Select, act, undo. The bar shows only while something is selected, and once the work is done it hands over to a toast.

## Anatomy

- **Bar.** It floats at the bottom centre of the area it acts on, in the inverse colours (`bg-inverse`): dark on a light app, light on a dark one, so it reads as a layer above the rows.
- **Count.** "3 selected", after a dash mark like a mixed checkbox. The number rolls as it changes.
- **Select all.** "Select all 214" follows the count while more items exist than are picked, pages included. It folds away once everything is picked.
- **Actions.** Up to four, each a word and an icon, in the order the view uses them most. A removal comes last, in red.
- **More actions (···).** Every action past the fourth, in a menu that opens upward. An action with choices (Assign, Label) opens its own menu, or a submenu under ···.
- **Esc ×.** Clears the selection, with its key printed in the button.

## Bulk actions or the table's batch bar?

| Where | Use |
|---|---|
| A DataTable | Its `batchActions`: the toolbar morphs into the selection bar in place |
| A list, a thread list, files, a card grid | `BulkActions` with `useRowSelection` |
| Selected text | Selection toolbar |

## Rules

1. **Selection is for bulk actions only.** If no action works on several items at once, the rows aren't selectable.
2. **Four actions, then ···.** The first four of `actions` show in the order you give, and the rest wait under ···, so the bar stays one glance wide.
3. **The removal goes last, in red.** An action with `tone: "danger"` moves to the end wherever it sits in the array; with more than four, it waits under ···.
4. **Undo instead of asking.** After an action, clear the selection and confirm with `toast()` and an Undo action shown for 8s. Only what can't be undone asks first, in a ConfirmModal.
5. **The toast says what happened to how many.** "3 conversations archived". It arrives at the top right like every Vita toast, so nothing has to make room for it.
6. **It lives in the area it acts on.** The nearest positioned ancestor (`relative`) is the area it centres in: put it beside the scrolling list, not inside it, and pad the list's foot (`pb-20`) so the last row scrolls clear of the bar.
7. **One bar per area.** Two lists side by side are selected one at a time.

## Keys

| Keys | Action |
|---|---|
| `Space` | Toggle the focused checkbox |
| `X` | Toggle the focused row (`rowProps` marks it) |
| `⇧`-click, `⇧X` | Select the run from the last row toggled to this one |
| `⌘A` / `Ctrl+A` | Select every row in the list |
| `Esc` | Clear the selection, unless a menu, dialog or field takes the key first |
| `←` / `→` | Move between the bar's controls (one Tab stop) |

## States

- **Arrives.** The first selection raises it from the area's lower edge (`animate-enter-slide-up`, expressive), visible from the first frame of the enter.
- **Changes.** The count rolls, and Select all folds sideways (`reveal-x`) as it comes and goes, so the bar's width follows instead of jumping.
- **Leaves.** Clearing the last row sinks it out (`animate-exit-slide-down`, 150ms) before it unmounts. Focus inside it goes back to where it came from.
- **Reduced motion.** The rise and the sink become fades.
- **Hover, pressed, focus and open.** An action takes a wash of the inverse ink on hover (10%) and press (15%), and the focus ring from the keyboard. It keeps the wash while its menu is open, and the menu's chevron turns up.
- **Disabled.** The action dims to 40%, and its tooltip says why (`hint`).

## Accessibility

- **A labelled toolbar.** `role="toolbar"` named by `label` ("Actions on selected conversations"), with one Tab stop and arrows inside.
- **The count is announced politely.** A live region outside the bar says "3 selected" as it changes, the first selection included.
- **Every checkbox names its row.** "Select Ana Silva, Refund for a double charge", never only "Select".

## On a phone

- **Icons only.** Under a finger the actions show only their icons (Button), Esc × is only ×, and a bar wider than the screen scrolls sideways inside itself.

## Example

```tsx
const selection = useRowSelection(conversations.map((c) => c.id))
const n = selection.count

const archive = () => {
  const picked = [...selection.selected]
  archiveConversations(picked)
  selection.clear()
  toast({ kind: "success", title: `${n} conversations archived`, action: { label: "Undo", onClick: () => restore(picked) }, duration: 8000 })
}

<div className="relative h-full">
  <div className="h-full overflow-y-auto pb-20" {...selection.listProps}>
    <ListGroup aria-label="Conversations">
      {conversations.map((c) => (
        <ListItem
          key={c.id}
          selected={selection.isSelected(c.id)}
          media={<Checkbox aria-label={`Select ${c.customer}, ${c.subject}`} checked={selection.isSelected(c.id)} onClick={(e) => selection.toggle(c.id, { range: e.shiftKey })} {...selection.rowProps(c.id)} />}
          title={c.subject}
        />
      ))}
    </ListGroup>
  </div>
  <BulkActions
    label="Actions on selected conversations"
    count={n}
    total={conversations.length}
    onSelectAll={selection.selectAll}
    onClear={selection.clear}
    actions={[
      { id: "resolve", label: "Resolve", icon: CheckmarkOutline, onSelect: resolve },
      { id: "archive", label: "Archive", icon: Archive, onSelect: archive },
      { id: "delete", label: "Delete", icon: TrashCan, tone: "danger", onSelect: remove },
    ]}
  />
</div>
```

## Don't

- **A bulk bar on a DataTable.** The table's batch bar already morphs from its toolbar, and two bars compete for the same selection.
- **A confirmation before a reversible action.** It costs a click every time, while Undo in the toast costs one only when it's needed.
- **More than one red action.** Only removal is red.
- **The selection kept after an action.** Clear it, so the bar leaves and the toast has the moment.
