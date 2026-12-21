import * as React from "react"
import type { IconType } from "@/registry/icons"
import { Magnify } from "@/registry/pictograms"
import { cn } from "@/registry/lib/utils"
import { useFlip } from "@/registry/hooks/use-flip"
import { Search } from "@/registry/ui/search"
import { IconPlaceholder } from "@/registry/ui/icon-placeholder"
import { ListGroup, ListItem, ListSection } from "@/registry/ui/list-item"
import { EmptyState } from "@/registry/ui/empty-state"

/**
 * NewTab, what a blank document tab holds (⌘T): one field to open anything in this tab, the apps, and the things
 * opened lately. The field has focus, so the left hand types at once; Enter opens the top match. Typing narrows the
 * apps and the recent things in place, and words that match nothing go to `onSearch` (the product's search or agent).
 * Goes inside DocumentTabs' sheet. Finding anything from anywhere, as a panel → GlobalSearch.
 */
export interface NewTabApp {
  id: string
  name: string
  icon: IconType
  tone?: "neutral" | "brand"
  onOpen: () => void
}

export interface NewTabRecent {
  id: string
  /** The thing's own name: a thread's subject, a file name, a run. */
  name: string
  /** The app it lives in. */
  app: string
  /** Where in the app: an inbox, a folder, a project. */
  context?: string
  icon: IconType
  tone?: "neutral" | "brand"
  onOpen: () => void
}

const matches = (query: string, ...words: (string | undefined)[]) => {
  const q = query.trim().toLowerCase()
  return !q || words.some((w) => w?.toLowerCase().includes(q))
}

export function NewTab({ apps, recents = [], onSearch, autoFocus = true, label = "Open in this tab", placeholder = "An app, a file or a thread", className }: {
  apps: NewTabApp[]
  recents?: NewTabRecent[]
  /** Enter on words that open nothing here: search the product, or hand them to an agent. */
  onSearch?: (query: string) => void
  /** The field takes focus when the tab opens. Off where it renders with the page (a docs example), not on ⌘T. */
  autoFocus?: boolean
  label?: string
  placeholder?: string
  className?: string
}) {
  const [query, setQuery] = React.useState("")
  const grid = React.useRef<HTMLDivElement>(null)
  // The apps that stay glide to their new places as the query narrows them.
  useFlip(grid)
  const shownApps = apps.filter((a) => matches(query, a.name))
  const shownRecents = recents.filter((r) => matches(query, r.name, r.app, r.context))
  const nothing = !!query.trim() && !shownApps.length && !shownRecents.length

  const openTop = (q: string) => {
    if (!q.trim()) return
    const top = shownApps[0] ?? shownRecents[0]
    if (top) top.onOpen()
    else onSearch?.(q.trim())
  }

  // Sections and the empty state fold open and shut (reveal) as the query changes; nothing pops in or out.
  const fold = (open: boolean, children: React.ReactNode) => (
    <div className={cn("reveal", open && "reveal-open")} aria-hidden={!open || undefined} inert={!open}>
      <div className="pt-6">{children}</div>
    </div>
  )

  return (
    <div className={cn("mx-auto flex w-full max-w-2xl flex-col px-5 pt-16 pb-10 stagger", className)}>
      <Search size="lg" label={label} placeholder={placeholder} value={query} onValueChange={setQuery} onSubmitSearch={openTop} autoFocus={autoFocus} />

      {fold(shownApps.length > 0, (
        <ListSection title="Apps">
          <div ref={grid} className="grid grid-cols-3 gap-1 sm:grid-cols-4">
            {shownApps.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={a.onOpen}
                className="flex min-w-0 flex-col items-center gap-2 rounded-md px-2 pt-3 pb-2.5 text-body text-foreground duration-fast-02 hover:bg-hover focus-ring active:bg-active"
              >
                <IconPlaceholder icon={a.icon} tone={a.tone} size="lg" />
                <span className="max-w-full truncate">{a.name}</span>
              </button>
            ))}
          </div>
        </ListSection>
      ))}

      {recents.length > 0 && fold(shownRecents.length > 0, (
        <ListSection title="Recent">
          <ListGroup>
            {shownRecents.map((r) => (
              <ListItem key={r.id} icon={r.icon} tone={r.tone} title={r.name} subtitle={r.context ? `${r.app} · ${r.context}` : r.app} onClick={r.onOpen} />
            ))}
          </ListGroup>
        </ListSection>
      ))}

      {fold(nothing, (
        <EmptyState
          size="sm"
          pictogram={Magnify}
          title={`Nothing here called “${query.trim()}”`}
          description={onSearch ? "Press Enter to search everything." : "Try another word, or the app it lives in."}
        />
      ))}
    </div>
  )
}
