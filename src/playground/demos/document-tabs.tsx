import * as React from "react"
import { Add, Bot, Catalog, Chat, Document, Email, Flow, Folder, Report, Table } from "@/registry/icons"
import type { DemoMap } from "./types"
import { Stack } from "@/registry/ui/layout"
import { Text, Heading } from "@/registry/ui/text"
import { DocumentTabs, type DocumentTab } from "@/registry/ui/document-tabs"
import { NewTab, type NewTabApp, type NewTabRecent } from "@/registry/blocks/new-tab"

const open = () => {}

const theoApps: NewTabApp[] = [
  { id: "agents", name: "Agents", icon: Bot, tone: "brand", onOpen: open },
  { id: "chat", name: "Chat", icon: Chat, onOpen: open },
  { id: "inbox", name: "Inbox", icon: Email, onOpen: open },
  { id: "files", name: "Files", icon: Folder, onOpen: open },
  { id: "runs", name: "Runs", icon: Flow, onOpen: open },
  { id: "knowledge", name: "Knowledge", icon: Catalog, onOpen: open },
  { id: "reports", name: "Reports", icon: Report, onOpen: open },
  { id: "tables", name: "Tables", icon: Table, onOpen: open },
]

const theoRecents: NewTabRecent[] = [
  { id: "r1", name: "Refund for order 4821", app: "Inbox", context: "Support", icon: Email, onOpen: open },
  { id: "r2", name: "Escalation rules.md", app: "Files", context: "Policies", icon: Document, onOpen: open },
  { id: "r3", name: "Nightly evaluation", app: "Runs", context: "Support triage", icon: Flow, onOpen: open },
  { id: "r4", name: "Support triage", app: "Agents", context: "Production", icon: Bot, tone: "brand", onOpen: open },
  { id: "r5", name: "Weekly resolution rate", app: "Reports", icon: Report, onOpen: open },
]

const theoTabs: DocumentTab[] = [
  { id: "agent", title: "Support triage", icon: Bot, tone: "brand" },
  { id: "thread", title: "Refund for order 4821", icon: Email },
  { id: "file", title: "Escalation rules.md", icon: Document },
  { id: "run", title: "Nightly evaluation", icon: Flow, status: { kind: "in-progress", label: "Running" } },
]

const manyTabs: DocumentTab[] = [
  ...theoTabs,
  { id: "t5", title: "Weekly resolution rate", icon: Report },
  { id: "t6", title: "Billing questions", icon: Chat },
  { id: "t7", title: "Customer accounts", icon: Table },
  { id: "t8", title: "Returns policy", icon: Catalog },
  { id: "t9", title: "Invoice 2026-118.pdf", icon: Document },
  { id: "t10", title: "Order lookup", icon: Bot, tone: "brand" },
  { id: "t11", title: "Late delivery, order 5170", icon: Email },
  { id: "t12", title: "Prompt changes", icon: Flow },
]

const statusTabs: DocumentTab[] = [
  { id: "s1", title: "Nightly evaluation", icon: Flow, status: { kind: "in-progress", label: "Running" } },
  { id: "s2", title: "Order lookup", icon: Bot, tone: "brand", status: { kind: "pending", label: "Waiting for you" } },
  { id: "s3", title: "Import customer accounts", icon: Table, status: { kind: "error", label: "Failed" } },
  { id: "s4", title: "Escalation rules.md", icon: Document },
]

const blank = (n: number): DocumentTab => ({ id: `new-${n}`, title: "New tab", icon: Add })

/** A stand-in for what a product shows in a tab: the thing's own page. */
function Thing({ tab }: { tab: DocumentTab }) {
  return (
    <Stack gap="xs" className="p-6">
      <Heading level={2}>{tab.title}</Heading>
      <Text tone="muted">{tab.status ? `${tab.status.label}.` : "Its page fills the sheet."}</Text>
    </Stack>
  )
}

/** The owner of the tabs: a product keeps this state in its shell, one strip per window. */
function TabsDemo({ initial, front, shortcuts = false, className = "h-96" }: { initial: DocumentTab[]; front?: string; shortcuts?: boolean; className?: string }) {
  const [tabs, setTabs] = React.useState(initial)
  const [value, setValue] = React.useState(front ?? initial[0]?.id)
  const next = React.useRef(1)
  // Tabs there when the page loads don't take focus; a tab opened with + or ⌘T does.
  const [loaded] = React.useState(() => new Set(initial.map((t) => t.id)))
  const openNew = () => {
    const tab = blank(next.current++)
    setTabs((t) => [...t, tab])
    setValue(tab.id)
  }
  const reorder = (ids: string[]) => setTabs((t) => ids.flatMap((id) => t.filter((x) => x.id === id)))
  const current = tabs.find((t) => t.id === value)
  return (
    <DocumentTabs
      tabs={tabs}
      value={value}
      onValueChange={setValue}
      onClose={(id) => setTabs((t) => t.filter((x) => x.id !== id))}
      onNew={openNew}
      onReorder={reorder}
      shortcuts={shortcuts}
      className={className}
    >
      {current && (current.id.startsWith("new-") ? <NewTab apps={theoApps} recents={theoRecents} onSearch={open} autoFocus={!loaded.has(current.id)} /> : <Thing tab={current} />)}
    </DocumentTabs>
  )
}

export const documentTabDemos: DemoMap = {
  "components/document-tabs": [
    {
      title: "The things a person has open",
      description: "Click a tab to bring it forward, + (⌘T) for a new tab, × or ⌘W to close. The front tab is cut from the sheet below it.",
      render: () => <TabsDemo initial={theoTabs} shortcuts />,
    },
    {
      title: "Many tabs",
      description: "Tabs shrink to 120px, then the row scrolls sideways and the count lists every open tab.",
      render: () => <TabsDemo initial={manyTabs} front="t9" className="h-72 max-w-2xl" />,
    },
    {
      title: "Status",
      description: "A glyph after the title says what the thing is doing; screen readers hear its word with the title.",
      render: () => <TabsDemo initial={statusTabs} className="h-72" />,
    },
    {
      title: "Hover and close",
      description: "× shows on the front tab and on the tab under the pointer, always under a finger. A middle click closes too; closing the front tab brings its right neighbour forward.",
      render: () => <TabsDemo initial={theoTabs} front="thread" className="h-72" />,
    },
    {
      title: "Dragging",
      description: "Drag a tab along the row (hold it first on a phone); the others make room. From the keyboard, focus a tab and press Shift with ← or →.",
      render: () => <TabsDemo initial={theoTabs} className="h-72" />,
    },
    {
      title: "Empty, then a new tab",
      description: "The strip is never empty: closing the last tab opens a new one, ready to type into.",
      render: () => <TabsDemo initial={[blank(0)]} className="h-140" />,
    },
  ],
  "patterns/new-tab": [
    {
      title: "A new tab",
      description: "⌘T or + opens it with the field focused: type and press Enter, or pick an app or something recent.",
      render: () => <TabsDemo initial={[...theoTabs.slice(0, 2), blank(0)]} front="new-0" className="h-160" />,
    },
    {
      title: "Typing narrows it",
      description: "Try “refund”: the apps fold away and the recent thread stays. Words that match nothing go to the product's search on Enter.",
      render: () => <NewTab apps={theoApps} recents={theoRecents} onSearch={open} autoFocus={false} />,
    },
  ],
}
