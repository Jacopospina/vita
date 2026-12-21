import * as React from "react"
import { Archive, Checkmark, CheckmarkOutline, Close, Download, FolderMoveTo, Merge, Share, Tag, TrashCan, UserFollow } from "@/registry/icons"
import { BulkActions, type BulkAction } from "@/registry/blocks/bulk-actions"
import { useRowSelection } from "@/registry/hooks/use-row-selection"
import { Button } from "@/registry/ui/button"
import { Checkbox } from "@/registry/ui/checkbox"
import { ListGroup, ListItem } from "@/registry/ui/list-item"
import { MenuCheckboxItem, MenuItem, MenuLabel } from "@/registry/ui/menu"
import { toast } from "@/registry/ui/notification"
import { cn } from "@/registry/lib/utils"
import type { DemoMap } from "./types"

type Conversation = { id: string; customer: string; subject: string; agent: string; status: "Open" | "Resolved"; labels: string[] }

const CONVERSATIONS: Conversation[] = [
  { id: "c1", customer: "Ana Silva", subject: "Refund for a double charge", agent: "Refund assistant", status: "Open", labels: ["Billing"] },
  { id: "c2", customer: "Marcus Webb", subject: "Can't sign in after the update", agent: "Support triage", status: "Open", labels: ["Account"] },
  { id: "c3", customer: "Priya Nair", subject: "Change the delivery address", agent: "Support triage", status: "Open", labels: [] },
  { id: "c4", customer: "Tom Becker", subject: "Invoice for March is missing", agent: "Refund assistant", status: "Open", labels: ["Billing"] },
  { id: "c5", customer: "Lea Moreau", subject: "Cancel my subscription", agent: "Retention agent", status: "Open", labels: ["Account"] },
  { id: "c6", customer: "Kenji Sato", subject: "Order arrived damaged", agent: "Support triage", status: "Open", labels: [] },
  { id: "c7", customer: "Olivia Hart", subject: "Add a second seat to our plan", agent: "Sales assistant", status: "Open", labels: ["Billing"] },
]
const PEOPLE = ["Maya Okafor", "Jonas Schmid", "Theo"]
const LABELS = ["Billing", "Account", "Urgent"]

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

/** Theo's inbox of conversations: pick rows, act on them, undo from the toast. */
function ConversationsDemo() {
  const [rows, setRows] = React.useState(CONVERSATIONS)
  // Archived and deleted rows fold away rather than vanish, and come back the same way on Undo.
  const [gone, setGone] = React.useState<ReadonlySet<string>>(() => new Set())
  const ids = React.useMemo(() => rows.filter((r) => !gone.has(r.id)).map((r) => r.id), [rows, gone])
  const s = useRowSelection(ids, { initial: ["c1", "c2", "c4"] })
  const picked = [...s.selected]
  const n = picked.length

  const update = (change: (r: Conversation) => Conversation) => setRows((all) => all.map((r) => (s.isSelected(r.id) ? change(r) : r)))
  const restore = (before: Conversation[]) => () => setRows(before)
  const remove = (verb: string) => {
    setGone((g) => new Set([...g, ...picked]))
    s.clear()
    toast({ kind: "success", title: `${plural(n, "conversation")} ${verb}`, action: { label: "Undo", onClick: () => setGone((g) => new Set([...g].filter((id) => !picked.includes(id)))) }, duration: 8000 })
  }
  const labelState = (label: string): boolean | "indeterminate" => {
    const holding = rows.filter((r) => s.isSelected(r.id) && r.labels.includes(label)).length
    return holding === 0 ? false : holding === n ? true : "indeterminate"
  }

  const actions: BulkAction[] = [
    {
      id: "assign",
      label: "Assign",
      icon: UserFollow,
      menu: (
        <>
          <MenuLabel>Assign to</MenuLabel>
          {PEOPLE.map((person) => (
            <MenuItem
              key={person}
              onSelect={() => {
                const before = rows
                update((r) => ({ ...r, agent: person }))
                s.clear()
                toast({ kind: "success", title: `Assigned to ${person}`, subtitle: plural(n, "conversation"), action: { label: "Undo", onClick: restore(before) }, duration: 8000 })
              }}
            >
              {person}
            </MenuItem>
          ))}
        </>
      ),
    },
    {
      id: "resolve",
      label: "Resolve",
      icon: CheckmarkOutline,
      onSelect: () => {
        const before = rows
        update((r) => ({ ...r, status: "Resolved" }))
        s.clear()
        toast({ kind: "success", title: `${plural(n, "conversation")} resolved`, action: { label: "Undo", onClick: restore(before) }, duration: 8000 })
      },
    },
    {
      id: "label",
      label: "Label",
      icon: Tag,
      menu: LABELS.map((label) => (
        <MenuCheckboxItem
          key={label}
          checked={labelState(label)}
          // The menu stays open, so several labels can be set at once.
          onSelect={(e) => {
            e.preventDefault()
            const all = labelState(label) === true
            update((r) => ({ ...r, labels: all ? r.labels.filter((l) => l !== label) : [...new Set([...r.labels, label])] }))
          }}
        >
          {label}
        </MenuCheckboxItem>
      )),
    },
    { id: "archive", label: "Archive", icon: Archive, onSelect: () => remove("archived") },
    { id: "export", label: "Export", icon: Download, onSelect: () => toast({ kind: "info", title: "Export started", subtitle: `${plural(n, "conversation")}, as CSV` }) },
    { id: "delete", label: "Delete", icon: TrashCan, tone: "danger", onSelect: () => remove("deleted") },
  ]

  return (
    <div className="relative h-96 w-full overflow-hidden rounded-lg border border-border-subtle bg-background">
      <div className="h-full overflow-y-auto p-4 pb-20" {...s.listProps}>
        <div className="flex items-center gap-2.5 px-2.5 pb-2">
          <Checkbox label="All conversations" checked={s.allChecked} onCheckedChange={() => (s.allChecked === true ? s.clear() : s.selectAll())} />
        </div>
        <ListGroup aria-label="Conversations">
          {rows.map((r) => (
            <ListItem
              key={r.id}
              // The row keeps a minimum height and padding of its own, so folding it lets go of both.
              className={cn("reveal", gone.has(r.id) ? "opacity-0 *:min-h-0 *:py-0" : "reveal-open")}
              selected={s.isSelected(r.id)}
              media={
                <Checkbox
                  aria-label={`Select ${r.customer}, ${r.subject}`}
                  checked={s.isSelected(r.id)}
                  disabled={gone.has(r.id)}
                  onClick={(e) => s.toggle(r.id, { range: e.shiftKey })}
                  {...s.rowProps(r.id)}
                />
              }
              title={`${r.customer} · ${r.subject}`}
              subtitle={`${r.agent} · ${[r.status, ...r.labels].join(", ")}`}
            />
          ))}
        </ListGroup>
      </div>
      <BulkActions label="Actions on selected conversations" count={n} total={ids.length} actions={actions} onSelectAll={s.selectAll} onClear={s.clear} />
    </div>
  )
}

/** One bar in a frame of its own, with a way to bring it back once it's cleared. */
function BarDemo({ count, total, actions, label, noun }: { count: number; total: number; actions: BulkAction[]; label: string; noun: string }) {
  const [n, setN] = React.useState(count)
  return (
    <div className="relative grid h-40 w-full place-items-center overflow-hidden rounded-lg border border-border-subtle bg-layer-1">
      <div className={cn("reveal", n === 0 && "reveal-open")} inert={n > 0 || undefined}>
        <div>
          <Button variant="secondary" onClick={() => setN(count)}>
            Select {plural(count, noun)}
          </Button>
        </div>
      </div>
      <BulkActions label={label} count={n} total={total} actions={actions} onSelectAll={() => setN(total)} onClear={() => setN(0)} />
    </div>
  )
}

const done = (title: string) => () => toast({ kind: "success", title, action: { label: "Undo", onClick: () => {} }, duration: 8000 })

const FILE_ACTIONS: BulkAction[] = [
  { id: "share", label: "Share", icon: Share, onSelect: () => toast({ kind: "info", title: "Link copied", subtitle: "Anyone in the workspace can open these 5 files." }) },
  { id: "move", label: "Move", icon: FolderMoveTo, onSelect: done("5 files moved to Archive") },
  { id: "download", label: "Download", icon: Download, onSelect: () => toast({ kind: "info", title: "Download started", subtitle: "5 files, as one ZIP" }) },
  { id: "delete", label: "Delete", icon: TrashCan, tone: "danger", onSelect: done("5 files deleted") },
]

const APPROVAL_ACTIONS: BulkAction[] = [
  { id: "approve", label: "Approve", icon: Checkmark, onSelect: done("12 refunds approved") },
  { id: "deny", label: "Deny", icon: Close, tone: "danger", onSelect: done("12 refunds denied") },
]

const MERGE_ACTIONS: BulkAction[] = [
  { id: "merge", label: "Merge", icon: Merge, disabled: true, hint: "Pick 2 conversations to merge them" },
  { id: "resolve", label: "Resolve", icon: CheckmarkOutline, onSelect: done("3 conversations resolved") },
  { id: "archive", label: "Archive", icon: Archive, onSelect: done("3 conversations archived") },
]

export const bulkActionsDemos: DemoMap = {
  "patterns/bulk-actions": [
    {
      title: "Act on several conversations at once",
      description: "Three are picked. Shift-click picks a run, X picks the row in focus, ⌘A picks every row and Esc clears. Archive, and a toast offers Undo.",
      render: () => <ConversationsDemo />,
    },
    {
      title: "Four actions, the removal last",
      description: "Files: Share, Move and Download, then Delete in red. Select all picks the other 209.",
      render: () => <BarDemo count={5} total={214} actions={FILE_ACTIONS} label="Actions on selected files" noun="file" />,
    },
    {
      title: "Everything picked: no Select all",
      description: "Twelve refund requests out of twelve. Select all folds away.",
      render: () => <BarDemo count={12} total={12} actions={APPROVAL_ACTIONS} label="Actions on selected refunds" noun="refund" />,
    },
    {
      title: "An action that can't run says why",
      description: "Merge needs exactly two conversations; its tooltip says so.",
      render: () => <BarDemo count={3} total={31} actions={MERGE_ACTIONS} label="Actions on selected conversations" noun="conversation" />,
    },
  ],
}
