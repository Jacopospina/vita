import * as React from "react"
import { Activity, Book, Document, DocumentPdf, Link, Share, Template, UserMultiple } from "@/registry/icons"
import type { IconType } from "@/registry/icons"
import { DragChip, DragSource, DropZone, SendToMenu, dragSourceClass, type DragResource, type DropAction } from "@/registry/blocks/drag-and-drop"
import { IconPlaceholder } from "@/registry/ui/icon-placeholder"
import { OverflowMenu } from "@/registry/ui/menu-button"
import { Stack } from "@/registry/ui/layout"
import { Tag } from "@/registry/ui/tag"
import { Text } from "@/registry/ui/text"
import { Tile } from "@/registry/ui/tile"
import { cn } from "@/registry/lib/utils"
import type { DemoMap } from "./types"

type Source = DragResource & { icon: IconType }

const SOURCES: Source[] = [
  { kind: "knowledge-source", id: "refunds", label: "Refund policy", detail: "PDF · 12 pages", icon: DocumentPdf, href: "https://theo.example/knowledge/refunds" },
  { kind: "knowledge-source", id: "shipping", label: "Shipping times", detail: "Help center article", icon: Document, href: "https://theo.example/knowledge/shipping" },
  { kind: "run", id: "run-4821", label: "Run 4821", detail: "Support triage · Handed to a person", icon: Activity, href: "https://theo.example/runs/4821" },
  { kind: "template", id: "welcome", label: "Welcome reply", detail: "Template · Nothing on this page takes it", icon: Template },
]

/** One thing people can carry: its row, with the same drops in its menu. */
function SourceRow({ source }: { source: Source }) {
  return (
    <DragSource resource={source} icon={source.icon}>
      <Tile elevated className="flex-row items-center gap-2.5 py-2 pr-1.5 pl-2">
        <IconPlaceholder icon={source.icon} tone="brand" size="md" />
        <Stack gap="none" className="min-w-0 flex-1">
          <Text truncate>{source.label}</Text>
          <Text variant="footnote" tone="muted" truncate>{source.detail}</Text>
        </Stack>
        <OverflowMenu label={`${source.label} options`}>
          <SendToMenu resource={source} />
        </OverflowMenu>
      </Tile>
    </DragSource>
  )
}

/** Theo's workspace: knowledge and runs on the left, an agent and a reply draft on the right. */
function Workspace() {
  const [knowledge, setKnowledge] = React.useState(["Help center"])
  const [links, setLinks] = React.useState<string[]>([])
  const [shared, setShared] = React.useState<string[]>([])

  const add = (set: React.Dispatch<React.SetStateAction<string[]>>, label: string) => {
    set((all) => (all.includes(label) ? all : [...all, label]))
    return () => set((all) => all.filter((l) => l !== label))
  }

  const addKnowledge: DropAction = {
    id: "triage-knowledge",
    accepts: ["knowledge-source"],
    label: "Add to Support triage's knowledge",
    destination: "Support triage",
    done: "Added to Support triage",
    icon: Book,
    onDrop: (r) => add(setKnowledge, r.label),
  }
  const linkInReply: DropAction = {
    id: "reply-link",
    accepts: ["knowledge-source", "run"],
    label: "Link it in your reply",
    destination: "Reply",
    done: "Linked in your reply",
    icon: Link,
    onDrop: (r) => add(setLinks, r.label),
  }
  const shareRun: DropAction = {
    id: "support-queue",
    accepts: ["run"],
    label: "Share this run with the Support queue",
    destination: "Support queue",
    done: "Shared with the Support queue",
    detail: (r) => `${r.label} joins the queue's review list`,
    icon: Share,
    onDrop: (r) => add(setShared, r.label),
  }

  return (
    <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-2">
      <Stack gap="sm">
        <Text variant="headline">Knowledge and runs</Text>
        {SOURCES.map((s) => <SourceRow key={s.id} source={s} />)}
      </Stack>
      <div className="relative flex flex-col gap-6 pb-20">
        <DropZone action={addKnowledge}>
          <Tile elevated>
            <Text variant="headline">Support triage</Text>
            <Text variant="footnote" tone="muted">Answers from</Text>
            <div className="flex flex-wrap gap-1">
              {knowledge.map((k) => <Tag key={k} icon={Book}>{k}</Tag>)}
            </div>
          </Tile>
        </DropZone>
        <DropZone action={linkInReply}>
          <Tile elevated>
            <Text variant="headline">Reply to Ana Silva</Text>
            <Text>Hi Ana, the double charge is refunded today. It shows on your statement within 5 days.</Text>
            <div className={cn("reveal", links.length > 0 && "reveal-open")}>
              <div className="flex flex-wrap gap-1">
                {links.map((l) => <Tag key={l} tone="brand" icon={Link}>{l}</Tag>)}
              </div>
            </div>
          </Tile>
        </DropZone>
        <div className={cn("reveal", shared.length > 0 && "reveal-open")}>
          <Text variant="footnote" tone="muted">Shared with the Support queue: {shared.join(", ")}</Text>
        </div>
        <DropZone action={shareRun} className="absolute inset-x-0 bottom-0" />
      </div>
    </div>
  )
}

/** Still frames of every state, on a kind nothing on the page carries, so they never join a real drag. */
const preview: DropAction = {
  id: "preview",
  accepts: ["preview"],
  label: "Add to the draft",
  destination: "Draft",
  done: "Added to the draft",
  icon: Link,
  detail: "Adds a link to the run",
  onDrop: () => {},
}

function Frame({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <Stack gap="sm">
      {children}
      <Text variant="caption" tone="muted">{caption}</Text>
    </Stack>
  )
}

function States() {
  const draft = (
    <Tile elevated>
      <Text>Hi Ana, the double charge is refunded today.</Text>
    </Tile>
  )
  return (
    <div className="grid w-full grid-cols-1 gap-8 pt-3 sm:grid-cols-2">
      <Frame caption="Lifted: the row stays in place, faded and outlined">
        <div data-lifted="" className={cn(dragSourceClass, "rounded-lg")}>
          <Tile elevated className="flex-row items-center gap-2.5 py-2 pl-2">
            <IconPlaceholder icon={Activity} tone="brand" size="md" />
            <Text>Run 4821</Text>
          </Tile>
        </div>
      </Frame>
      <Frame caption="The chip that follows the pointer">
        <DragChip icon={Activity} label="Run 4821" detail="Support triage · Handed to a person" />
      </Frame>
      <Frame caption="Quiet: no drag, or one it doesn't take">
        <DropZone action={preview} state="idle">{draft}</DropZone>
      </Frame>
      <Frame caption="Ready: it takes the drag and says what the drop does">
        <DropZone action={preview} state="ready">{draft}</DropZone>
      </Frame>
      <Frame caption="Over: release to drop">
        <DropZone action={preview} state="over">{draft}</DropZone>
      </Frame>
      <Frame caption="A zone that exists only during the drag, over">
        <DropZone action={{ ...preview, id: "preview-bar", icon: UserMultiple, label: "Share this run with the Support queue" }} state="over" />
      </Frame>
    </div>
  )
}

export const dragAndDropDemos: DemoMap = {
  "patterns/drag-and-drop": [
    {
      title: "Carry a resource to where it's needed",
      description: "Pick up a knowledge source or a run. Only the places that take it light up, each saying what the drop does; the template finds none. Every row's menu has the same drops under Send to.",
      render: () => <Workspace />,
    },
    {
      title: "Every state",
      description: "The lifted row, the chip, and a zone quiet, ready and under the pointer. A zone that exists only during the drag fades up in place.",
      render: () => <States />,
    },
  ],
}
