import * as React from "react"
import { ChevronDown, Close, OverflowMenuHorizontal } from "@/registry/icons"
import type { IconType } from "@/registry/icons"
import { cn } from "@/registry/lib/utils"
import { useExit } from "@/registry/hooks/use-exit"
import { AnimatedNumber } from "@/registry/ui/animated"
import { Button, IconButton } from "@/registry/ui/button"
import { DrawnMark, Icon } from "@/registry/ui/icon"
import { Kbd } from "@/registry/ui/kbd"
import { Menu, MenuContent, MenuItem, MenuSub, MenuSubContent, MenuSubTrigger, MenuTrigger } from "@/registry/ui/menu"
import { Tooltip } from "@/registry/ui/tooltip"

/**
 * BulkActions, the bar that floats at the bottom centre of a list while rows are selected: the count, Select all, up to
 * four actions (a removal last, in red), a ··· menu for the rest, and Esc × to clear. Its colours are the inverse of the
 * app's. It rises in on the first selection and leaves when nothing is selected; after an action, a toast with Undo
 * takes over (`toast` from Notification). Select rows with `useRowSelection`.
 * A DataTable keeps its own batch bar (it morphs from the table's toolbar); use this for lists, threads, files and cards.
 */

export interface BulkAction {
  id: string
  /** A verb on the selected rows: "Archive", "Move to", "Delete". */
  label: string
  icon: IconType
  onSelect?: () => void
  /** danger: takes something away (Delete). Always placed last, in red. */
  tone?: "default" | "danger"
  disabled?: boolean
  /** Why it can't be used now, or what it does when its label doesn't say all; shown in its tooltip. */
  hint?: string
  /** Opens a menu of choices instead (Label, Move to): MenuItem, MenuCheckboxItem, MenuLabel, MenuSeparator. */
  menu?: React.ReactNode
}

export interface BulkActionsProps {
  /** How many rows are selected; the bar shows while it is above zero. */
  count: number
  /** How many rows Select all would pick, pages included. Select all shows while `count` is below it. */
  total: number
  /** In the order the view uses them most. The first `max` show; the rest go under ···. */
  actions: BulkAction[]
  onSelectAll: () => void
  onClear: () => void
  /** Names the toolbar for screen readers: "Actions on selected threads". */
  label?: string
  /** Actions shown before ···. */
  max?: number
  className?: string
}

/** A typed key belongs to the field it was typed in. */
function inField(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
}

// The bar is the inverse of the app, so its controls take the inverse ink and washes of it, not the page's greys.
const ON_INVERSE = cn(
  "h-control-lg bg-transparent text-inverse-foreground",
  "hover:bg-inverse-foreground/10 active:bg-inverse-foreground/15 data-[state=open]:bg-inverse-foreground/10",
  "disabled:bg-transparent disabled:text-inverse-foreground/40",
)
const QUIET = "text-inverse-foreground/70 hover:text-inverse-foreground"
const DANGER = "text-error hover:text-error"

function Divider() {
  return <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-inverse-foreground/15" />
}

export function BulkActions({ count, total, actions, onSelectAll, onClear, label = "Actions on selected items", max = 4, className }: BulkActionsProps) {
  const bar = React.useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = React.useState(count > 0)
  // While it leaves, it keeps the last count it showed, so "0 selected" never flashes.
  const [shown, setShown] = React.useState(count)
  const [leaving, exit] = useExit(150)
  const countRef = React.useRef(count)
  React.useLayoutEffect(() => {
    countRef.current = count
  })
  // Where focus was before it entered the bar, so it goes back there when the bar leaves.
  const before = React.useRef<HTMLElement | null>(null)

  if (count > 0 && !mounted) setMounted(true)
  if (count > 0 && count !== shown) setShown(count)

  React.useEffect(() => {
    if (count > 0 || !mounted) return
    if (bar.current?.contains(document.activeElement)) before.current?.focus()
    exit(() => {
      if (countRef.current === 0) setMounted(false)
    })
  }, [count, mounted, exit])

  React.useEffect(() => {
    if (count === 0) return
    const onKey = (e: KeyboardEvent) => {
      // A menu, dialog or field that took Escape first keeps it.
      if (e.key !== "Escape" || e.defaultPrevented || inField(e.target)) return
      onClear()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [count, onClear])

  // A removal comes last, so the first `max` hold the everyday actions and the rest wait under ···.
  const ordered = React.useMemo(() => [...actions.filter((a) => a.tone !== "danger"), ...actions.filter((a) => a.tone === "danger")], [actions])
  const inline = ordered.slice(0, max)
  const more = ordered.slice(max)
  const all = shown >= total

  // One Tab stop: arrows, Home and End move between the bar's controls.
  const [current, setCurrent] = React.useState(0)
  React.useLayoutEffect(() => {
    const items = controls(bar.current)
    const active = Math.min(current, items.length - 1)
    items.forEach((b, i) => (b.tabIndex = i === active ? 0 : -1))
  })
  const onKeyDown = (e: React.KeyboardEvent) => {
    const items = controls(bar.current)
    const i = items.indexOf(document.activeElement as HTMLElement)
    if (i < 0) return
    const to = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : null
    if (to === null) return
    e.preventDefault()
    items[(to + items.length) % items.length]?.focus()
  }
  const onFocus = (e: React.FocusEvent) => {
    if (!bar.current?.contains(e.relatedTarget as Node)) before.current = e.relatedTarget as HTMLElement | null
    const i = controls(bar.current).indexOf(e.target as HTMLElement)
    if (i >= 0) setCurrent(i)
  }

  return (
    <>
      {/* Always mounted, so the first selection is announced too. */}
      <span className="sr-only" aria-live="polite">{count > 0 ? `${count} selected` : ""}</span>
      {mounted && (
        <div className="pointer-events-none absolute inset-x-4 bottom-5 z-20 flex justify-center">
          <div
            ref={bar}
            role="toolbar"
            aria-label={label}
            aria-orientation="horizontal"
            inert={leaving || count === 0 || undefined}
            onKeyDown={onKeyDown}
            onFocus={onFocus}
            className={cn(
              "pointer-events-auto flex max-w-full min-w-0 items-center overflow-x-auto scrollbar-none rounded-outer-2/2 bg-inverse p-2 text-body text-inverse-foreground shadow-floating",
              leaving ? "animate-exit-slide-down" : "animate-enter-slide-up",
              className,
            )}
          >
            <span className="flex shrink-0 items-center gap-2 pr-1 pl-1.5 whitespace-nowrap">
              <span aria-hidden className="grid size-4 shrink-0 place-items-center rounded-sm bg-inverse-foreground text-inverse">
                <DrawnMark kind="dash" on />
              </span>
              <span aria-hidden className="font-medium">
                <AnimatedNumber value={shown} /> selected
              </span>
            </span>
            {/* Select all keeps its slot while it comes and goes: it opens and closes sideways. */}
            <div className={cn("reveal-x shrink-0", !all && "reveal-x-open")} inert={all || undefined}>
              <div className="flex">
                <Button variant="ghost" size="md" className={cn(ON_INVERSE, QUIET)} onClick={onSelectAll}>
                  Select all <AnimatedNumber value={total} />
                </Button>
              </div>
            </div>
            {(inline.length > 0 || more.length > 0) && <Divider />}
            {inline.map((a) => <InlineAction key={a.id} action={a} />)}
            {more.length > 0 && (
              <Menu>
                <MenuTrigger asChild>
                  <IconButton icon={OverflowMenuHorizontal} label="More actions" size="md" className={ON_INVERSE} />
                </MenuTrigger>
                <MenuContent side="top" align="end" sideOffset={12}>
                  {more.map((a) => <OverflowAction key={a.id} action={a} />)}
                </MenuContent>
              </Menu>
            )}
            <Divider />
            <Tooltip content="Clear selection">
              <Button variant="ghost" size="md" icon={Close} aria-label="Clear selection" aria-keyshortcuts="Escape" className={cn(ON_INVERSE, QUIET, "gap-1.5 px-2")} onClick={onClear}>
                <Kbd keys="escape" className="border-inverse-foreground/20 bg-transparent text-inverse-foreground/70" />
              </Button>
            </Tooltip>
          </div>
        </div>
      )}
    </>
  )
}

/** The bar's focusable controls, in order. */
function controls(bar: HTMLElement | null): HTMLElement[] {
  if (!bar) return []
  return [...bar.querySelectorAll<HTMLElement>("button")].filter((b) => !b.closest("[inert]") && !(b as HTMLButtonElement).disabled)
}

/** An action in the bar: its words and icon (the icon alone under a finger), red when it takes something away. */
function InlineAction({ action: a }: { action: BulkAction }) {
  const look = cn(ON_INVERSE, a.tone === "danger" && DANGER)
  const button = a.menu ? (
    <Menu>
      <MenuTrigger asChild>
        <Button variant="ghost" size="md" icon={a.icon} disabled={a.disabled} className={cn(look, "group/bulk")}>
          {a.label}
          {/* A disclosure chevron: down while closed, turned up while its menu is open. */}
          <Icon as={ChevronDown} className="text-inverse-foreground/70 duration-moderate-01 ease-productive group-data-[state=open]/bulk:rotate-180" />
        </Button>
      </MenuTrigger>
      <MenuContent side="top" align="start" sideOffset={12}>
        {a.menu}
      </MenuContent>
    </Menu>
  ) : (
    <Button variant="ghost" size="md" icon={a.icon} disabled={a.disabled} className={look} onClick={a.onSelect}>
      {a.label}
    </Button>
  )
  if (!a.hint) return button
  // A disabled button takes no pointer, so its reason hangs on the slot around it.
  return (
    <Tooltip content={a.hint}>
      <span className="inline-flex shrink-0">{button}</span>
    </Tooltip>
  )
}

/** An action that waits under ···: a menu row, or a submenu for an action with choices. */
function OverflowAction({ action: a }: { action: BulkAction }) {
  if (a.menu)
    return (
      <MenuSub>
        <MenuSubTrigger disabled={a.disabled}>
          <span className="flex items-center gap-2">
            <Icon as={a.icon} />
            {a.label}
          </span>
        </MenuSubTrigger>
        <MenuSubContent>{a.menu}</MenuSubContent>
      </MenuSub>
    )
  return (
    <MenuItem icon={a.icon} danger={a.tone === "danger"} disabled={a.disabled} onSelect={a.onSelect}>
      {a.label}
    </MenuItem>
  )
}
