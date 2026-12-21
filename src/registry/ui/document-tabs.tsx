import * as React from "react"
import { Tabs as TabsPrimitive } from "radix-ui"
import { Add, ChevronDown, Close, Document, type IconType } from "@/registry/icons"
import { cn, motionMs, EASE_PRODUCTIVE } from "@/registry/lib/utils"
import { useShortcut, isMac } from "@/registry/hooks/use-shortcut"
import { collapseOut } from "@/registry/hooks/use-exit"
import { Button, IconButton } from "@/registry/ui/button"
import { Icon } from "@/registry/ui/icon"
import { IconPlaceholder } from "@/registry/ui/icon-placeholder"
import { StatusIndicator, type StatusKind } from "@/registry/ui/status-indicator"
import { Tooltip } from "@/registry/ui/tooltip"
import { AnimatedNumber } from "@/registry/ui/animated"
import { Menu, MenuTrigger, MenuContent, MenuRadioGroup, MenuRadioItem } from "@/registry/ui/menu"

/**
 * DocumentTabs, the things a person has OPEN (a thread, a file, a run), as a row of tabs over one content sheet,
 * like a browser. The front tab is cut from the sheet below it (flared corners), so tab and sheet read as one object.
 * Each tab is one box in every state, and the tabs touch: its app's icon, the title, a status glyph while it works, and
 * × as a square at its end, shown on the front tab and on hover. + opens a new tab (⌘T), ⌘W closes the front one,
 * ⌘1–5 bring one forward, drag (or Shift+arrows) reorders. Tabs shrink to 120px;
 * past that the row scrolls and a count opens the list of every open tab.
 * Peer views of ONE object (Overview · Activity) → Tabs. Moving between areas of the product → side navigation.
 */
export interface DocumentTab {
  id: string
  title: string
  /** The app the thing belongs to: a glyph, or the app's own mark. */
  icon?: IconType | React.ReactNode
  tone?: "neutral" | "brand"
  /** What it's doing, after the title: { kind: "in-progress", label: "Running" }. The label is read, not shown. */
  status?: { kind: StatusKind; label: string }
}

export interface DocumentTabsProps {
  tabs: DocumentTab[]
  /** The front tab's id. */
  value?: string
  onValueChange: (id: string) => void
  /** After the tab has left. Closing the front tab first brings its right neighbour forward (its left one at the end). */
  onClose: (id: string) => void
  /** Open a blank tab and bring it forward. Also called when the last tab closes: the strip is never empty. */
  onNew: () => void
  /** The new order. Without it, tabs can't be dragged. Update `tabs` in the same render, or the tab springs back. */
  onReorder?: (ids: string[]) => void
  /** Icon buttons at the strip's end (split the view, share). */
  actions?: React.ReactNode
  /** ⌘T, ⌘W and ⌘1–5. Off for every strip but the one the window owns. */
  shortcuts?: boolean
  label?: string
  /** The front tab's content, inside the sheet. */
  children?: React.ReactNode
  className?: string
}

const LEAVE_MS = 220
const ENTER_MS = 240
const SETTLE_MS = 150
/** A press that moves this far is a drag, not a click. */
const DRAG_PX = 4
/** Touch: a press this long without moving picks the tab up; moving sooner pans the row (as Tabs do). */
const HOLD_MS = 160
const HOLD_SLOP = 8

/** The mirror of collapseOut: a new tab grows from nothing, so its neighbours make room instead of jumping. */
function growIn(el: HTMLElement | undefined) {
  const duration = motionMs(ENTER_MS)
  if (!el || !duration) return
  const width = el.getBoundingClientRect().width
  el.animate([{ width: "0px", minWidth: "0px", opacity: 0 }, { width: `${width}px`, minWidth: "0px", opacity: 1 }], { duration, easing: EASE_PRODUCTIVE })
}

interface Drag {
  id: string
  /** How far the held tab is from its slot. */
  dx: number
  from: number
  to: number
  /** Each other tab's sideways shift, making room. */
  shift: Record<string, number>
  /** Released: the tab glides into its new slot before the order commits. */
  settling?: boolean
}

export function DocumentTabs({ tabs, value, onValueChange, onClose, onNew, onReorder, actions, shortcuts = true, label = "Open tabs", children, className }: DocumentTabsProps) {
  const items = React.useRef(new Map<string, HTMLDivElement>())
  const listRef = React.useRef<HTMLDivElement>(null)
  const [leaving, setLeaving] = React.useState<ReadonlySet<string>>(new Set())
  const leavingRef = React.useRef(new Set<string>())
  const timers = React.useRef<number[]>([])
  const [drag, setDrag] = React.useState<Drag | null>(null)
  const [overflowing, setOverflowing] = React.useState(false)
  const [tip, setTip] = React.useState<string | null>(null)
  const [announcement, setAnnouncement] = React.useState("")
  const flipFrom = React.useRef<Map<string, number> | null>(null)
  const refocus = React.useRef<string | null>(null)
  const known = React.useRef<Set<string> | null>(null)

  React.useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])

  const keep = (id: string) => (el: HTMLDivElement | null) => {
    if (el) items.current.set(id, el)
    else items.current.delete(id)
  }

  // A tab that wasn't there before grows in. Not on the first render: static layout never moves on load.
  React.useLayoutEffect(() => {
    const prev = known.current
    if (prev) for (const t of tabs) if (!prev.has(t.id)) growIn(items.current.get(t.id))
    known.current = new Set(tabs.map((t) => t.id))
  }, [tabs])

  // A keyboard move glides every tab from where it was (FLIP), and focus stays on the tab that moved.
  React.useLayoutEffect(() => {
    const from = flipFrom.current
    flipFrom.current = null
    if (from) {
      const duration = motionMs(240)
      for (const [id, left] of from) {
        const el = items.current.get(id)
        const dx = el ? left - el.getBoundingClientRect().left : 0
        if (el && duration && Math.abs(dx) > 0.5) el.animate([{ transform: `translateX(${dx}px)` }, { transform: "none" }], { duration, easing: EASE_PRODUCTIVE })
      }
    }
    if (refocus.current) {
      items.current.get(refocus.current)?.querySelector<HTMLElement>('[role="tab"]')?.focus({ preventScroll: true })
      refocus.current = null
    }
  }, [tabs])

  // A dropped tab and its neighbours take their new places with no transition: on screen they're already there.
  // The flag comes off once that frame's styles are computed.
  React.useLayoutEffect(() => {
    const list = listRef.current
    if (!list?.hasAttribute("data-dropping")) return
    void list.offsetWidth
    list.removeAttribute("data-dropping")
  }, [tabs, drag])

  // The front tab stays in the row's view. Only the row scrolls, never the page.
  const showFront = React.useCallback((behavior: ScrollBehavior) => {
    const list = listRef.current
    const el = list?.querySelector('[role="tab"][aria-selected="true"]')
    if (!list || !el) return
    // The row's inline padding holds the flares, so the tab counts as in view only with them.
    const pad = parseFloat(getComputedStyle(list).paddingInlineStart) || 0
    const l = list.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    const by = r.left - pad < l.left ? r.left - pad - l.left : r.right + pad > l.right ? r.right + pad - l.right : 0
    if (by) list.scrollBy({ left: by, behavior })
  }, [])

  React.useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const measure = () => {
      setOverflowing(list.scrollWidth > list.clientWidth + 1)
      showFront("auto")
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(list)
    return () => ro.disconnect()
  }, [tabs, showFront])

  const shownValue = React.useRef(value)
  React.useEffect(() => {
    if (value === shownValue.current) return
    shownValue.current = value
    showFront(motionMs(1) ? "smooth" : "auto")
  }, [value, showFront])

  const close = (id: string) => {
    if (leavingRef.current.has(id)) return
    const alive = tabs.filter((t) => !leavingRef.current.has(t.id))
    const at = alive.findIndex((t) => t.id === id)
    if (at < 0) return
    const next = alive[at + 1] ?? alive[at - 1]
    if (id === value && next) onValueChange(next.id)
    leavingRef.current.add(id)
    setLeaving(new Set(leavingRef.current))
    setTip(null)
    const undo = collapseOut(items.current.get(id) ?? null, LEAVE_MS)
    const done = () => {
      onClose(id)
      if (!next) onNew()
      leavingRef.current.delete(id)
      setLeaving(new Set(leavingRef.current))
      requestAnimationFrame(() => undo?.())
    }
    const ms = motionMs(LEAVE_MS)
    if (ms) timers.current.push(window.setTimeout(done, ms))
    else done()
  }

  const move = (id: string, by: -1 | 1) => {
    if (!onReorder) return
    const ids = tabs.map((t) => t.id)
    const from = ids.indexOf(id)
    const to = from + by
    if (from < 0 || to < 0 || to >= ids.length) return
    flipFrom.current = new Map(ids.map((i) => [i, items.current.get(i)?.getBoundingClientRect().left ?? 0]))
    refocus.current = id
    ids.splice(to, 0, ...ids.splice(from, 1))
    onReorder(ids)
    setAnnouncement(`${tabs[from].title}, ${to + 1} of ${ids.length}`)
  }

  const frontAt = (i: number) => {
    const t = tabs.filter((x) => !leavingRef.current.has(x.id))[i]
    if (t) onValueChange(t.id)
  }
  const on = shortcuts && tabs.length > 0
  useShortcut("mod+w", () => value && close(value), { enabled: on && !!value })
  useShortcut("mod+1", () => frontAt(0), { enabled: on })
  useShortcut("mod+2", () => frontAt(1), { enabled: on })
  useShortcut("mod+3", () => frontAt(2), { enabled: on })
  useShortcut("mod+4", () => frontAt(3), { enabled: on })
  useShortcut("mod+5", () => frontAt(4), { enabled: on })

  const startDrag = (e: React.PointerEvent<HTMLDivElement>, id: string) => {
    if (!onReorder || drag || e.button !== 0 || (e.target as HTMLElement).closest("[data-close]")) return
    const ids = tabs.map((t) => t.id)
    const from = ids.indexOf(id)
    if (from < 0 || leavingRef.current.has(id)) return
    const rects = ids.map((i) => items.current.get(i)?.getBoundingClientRect() ?? new DOMRect())
    const self = rects[from]
    const gap = rects.length > 1 ? rects[1].left - rects[0].right : 0
    const room = self.width + gap
    const pointer = e.pointerId
    const startX = e.clientX
    const startY = e.clientY
    const touch = e.pointerType === "touch"
    const list = listRef.current
    let lastX = e.clientX
    let held = !touch
    let dragging = false
    let panning = false
    let to = from
    let dx = 0

    const place = (x: number) => {
      dx = Math.max(rects[0].left - self.left, Math.min(rects[rects.length - 1].right - self.right, x - startX))
      const centre = self.left + self.width / 2 + dx
      to = rects.reduce((n, r, i) => (i !== from && r.left + r.width / 2 < centre ? n + 1 : n), 0)
      const shift: Record<string, number> = {}
      ids.forEach((i, k) => {
        if (k > from && k <= to) shift[i] = -room
        else if (k < from && k >= to) shift[i] = room
      })
      setDrag({ id, dx, from, to, shift })
    }

    const hold = touch
      ? window.setTimeout(() => {
          held = true
          dragging = true
          try { (e.target as HTMLElement).setPointerCapture?.(pointer) } catch { /* the pointer may already be gone */ }
          place(lastX)
        }, HOLD_MS)
      : 0

    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pointer) return
      if (!held) {
        // Moving before the hold is a pan: sideways scrolls the row by hand (it keeps sideways touches, touch-pan-y).
        if (!panning && (Math.abs(ev.clientX - startX) > HOLD_SLOP || Math.abs(ev.clientY - startY) > HOLD_SLOP)) {
          window.clearTimeout(hold)
          panning = true
        }
        if (panning && list) list.scrollLeft -= ev.clientX - lastX
        lastX = ev.clientX
        return
      }
      lastX = ev.clientX
      if (!dragging && Math.abs(ev.clientX - startX) < DRAG_PX) return
      if (!dragging) setTip(null)
      dragging = true
      place(ev.clientX)
    }

    const onUp = (ev: PointerEvent) => {
      if (ev.pointerId !== pointer) return
      window.clearTimeout(hold)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
      if (!dragging) return setDrag(null)
      const slot = to > from ? rects[to].right - self.right : to < from ? rects[to].left - self.left : 0
      const commit = () => {
        list?.setAttribute("data-dropping", "")
        setDrag(null)
        if (to !== from) {
          const next = [...ids]
          next.splice(to, 0, ...next.splice(from, 1))
          onReorder(next)
          setAnnouncement(`${tabs[from].title}, ${to + 1} of ${ids.length}`)
        }
      }
      const ms = motionMs(SETTLE_MS)
      if (!ms || ev.type === "pointercancel") return commit()
      setDrag((d) => (d ? { ...d, dx: slot, settling: true } : d))
      timers.current.push(window.setTimeout(commit, ms))
    }

    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onUp)
  }

  const frontIndex = tabs.findIndex((t) => t.id === value)
  const strip = (
    <div className="relative z-10 -mb-px flex min-w-0 items-end gap-1 ps-(--vita-radius-lg) pe-1 select-none">
      <TabsPrimitive.List
        ref={listRef}
        aria-label={label}
        loop
        className="group/list flex min-w-0 items-end overflow-x-auto px-(--flare) scrollbar-none touch-pan-y [--flare:var(--vita-radius-md)]"
      >
        {tabs.map((t, i) => {
          const held = drag?.id === t.id
          const gone = leaving.has(t.id)
          // The hairline between two quiet tabs; the front tab and its neighbours don't need it.
          const rule = i > 0 && i !== frontIndex && i - 1 !== frontIndex && !held && drag?.id !== tabs[i - 1]?.id
          const shift = (held ? drag?.dx : drag?.shift[t.id]) ?? 0
          return (
            <div
              key={t.id}
              ref={keep(t.id)}
              data-leaving={gone || undefined}
              onPointerDown={(e) => startDrag(e, t.id)}
              style={{ "--tab-shift": `${shift}px` } as React.CSSProperties}
              className={cn(
                "relative flex w-52 min-w-30 shrink items-end translate-x-(--tab-shift)",
                "before:pointer-events-none before:absolute before:top-2 before:-left-px before:h-4 before:w-px before:bg-divider before:duration-fast-02",
                !rule && "before:opacity-0",
                drag && !held && "duration-moderate-01 ease-spring",
                held && "z-20 cursor-grabbing",
                held && !drag?.settling && "transition-none",
                held && drag?.settling && "duration-fast-02 ease-spring",
                "group-data-dropping/list:transition-none",
                gone && "pointer-events-none opacity-0",
              )}
            >
              <Tooltip
                side="bottom"
                content={t.status ? `${t.title} · ${t.status.label}` : t.title}
                open={tip === t.id && !drag}
                onOpenChange={(open) => {
                  const title = items.current.get(t.id)?.querySelector<HTMLElement>("[data-title]")
                  setTip(open && title && title.scrollWidth > title.clientWidth ? t.id : null)
                }}
              >
                <TabsPrimitive.Trigger
                  value={t.id}
                  aria-keyshortcuts={shortcuts ? (isMac ? "Meta+W" : "Control+W") : undefined}
                  onKeyDown={(e) => {
                    if (!e.shiftKey || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return
                    e.preventDefault()
                    move(t.id, e.key === "ArrowLeft" ? -1 : 1)
                  }}
                  onMouseDown={(e) => { if (e.button === 1) e.preventDefault() }}
                  onAuxClick={(e) => {
                    if (e.button !== 1) return
                    e.preventDefault()
                    close(t.id)
                  }}
                  className={cn(
                    // One box for every tab, in every state: as tall as the front tab, so choosing one changes only its
                    // fill, border and weight, never its size or place. The end padding is the ×'s square.
                    "group/tab relative flex h-(--tab-h) w-full min-w-0 items-center gap-2 rounded-md border border-transparent pb-1 ps-1.5 pe-(--tab-h) text-body text-muted-foreground outline-none focus-ring-inset [--tab-h:calc(var(--spacing-control-lg)+var(--spacing-1))]",
                    "hover:bg-hover hover:text-foreground",
                    // Styled by aria-selected: the tooltip on the same element owns its data-state.
                    // The front tab takes the sheet's colour and opens its bottom edge into it.
                    "aria-selected:rounded-b-none aria-selected:border-border-subtle aria-selected:border-b-transparent aria-selected:bg-layer-1 aria-selected:font-medium aria-selected:text-foreground aria-selected:hover:bg-layer-1",
                    // Flared corners: a quarter circle the sheet's colour on each side, its rim the sheet's border, so the
                    // edge runs from the sheet up into the tab without a seam.
                    "before:pointer-events-none before:absolute before:right-[calc(100%+1px)] before:-bottom-px before:size-(--flare) before:opacity-0",
                    "before:bg-[radial-gradient(circle_at_0_0,transparent_calc(var(--flare)-1px),var(--color-border-subtle)_calc(var(--flare)-1px),var(--color-border-subtle)_var(--flare),var(--color-layer-1)_var(--flare))]",
                    "after:pointer-events-none after:absolute after:left-[calc(100%+1px)] after:-bottom-px after:size-(--flare) after:opacity-0",
                    "after:bg-[radial-gradient(circle_at_100%_0,transparent_calc(var(--flare)-1px),var(--color-border-subtle)_calc(var(--flare)-1px),var(--color-border-subtle)_var(--flare),var(--color-layer-1)_var(--flare))]",
                    "aria-selected:before:opacity-100 aria-selected:after:opacity-100",
                  )}
                >
                  <IconPlaceholder icon={t.icon ?? Document} tone={t.tone} size="sm" />
                  <span data-title className="min-w-0 truncate text-left">{t.title}</span>
                  {t.status && (
                    <StatusIndicator kind={t.status.kind} size="sm" className="shrink-0">
                      <span className="sr-only">{t.status.label}</span>
                    </StatusIndicator>
                  )}
                  {/* Not a button: a control inside a tab is nested interactive content. Keyboards close with ⌘W, the
                      pointer with this ×, a middle click or the menu. */}
                  <span
                    data-close
                    aria-hidden
                    onMouseDown={(e) => {
                      e.stopPropagation()
                      e.preventDefault()
                    }}
                    onClick={(e) => {
                      e.stopPropagation()
                      close(t.id)
                    }}
                    // A square as tall as the tab, flush with its end, its corners the tab's own: the whole height is
                    // the target, and the title stops where it starts.
                    className={cn(
                      "absolute -inset-y-px -end-px flex aspect-square cursor-pointer items-center justify-center rounded-md pb-1 text-muted-foreground duration-fast-02 group-aria-selected/tab:rounded-b-none",
                      "scale-90 opacity-0 hover:bg-hover hover:text-foreground active:bg-active",
                      "group-hover/tab:scale-100 group-hover/tab:opacity-100 group-focus-visible/tab:scale-100 group-focus-visible/tab:opacity-100",
                      "group-aria-selected/tab:scale-100 group-aria-selected/tab:opacity-100 pointer-coarse:scale-100 pointer-coarse:opacity-100",
                    )}
                  >
                    <Icon as={Close} size="sm" />
                  </span>
                </TabsPrimitive.Trigger>
              </Tooltip>
            </div>
          )
        })}
      </TabsPrimitive.List>

      <IconButton icon={Add} label="New tab" shortcut={shortcuts ? "mod+t" : undefined} tooltipSide="bottom" onClick={onNew} className="mb-1.5" />
      <span className="flex-1" />

      {/* All open tabs: only while some are scrolled out of view. It fades and gives its width back otherwise. */}
      <div className={cn("reveal-x mb-1.5", overflowing && "reveal-x-open")} aria-hidden={!overflowing || undefined} inert={!overflowing}>
        <div>
          <Menu>
            <Tooltip content="All open tabs" side="bottom">
              <MenuTrigger asChild>
                <Button variant="ghost" size="sm" aria-label={`All open tabs, ${tabs.length}`} className={cn("group tabular-nums", !overflowing && "scale-90 opacity-0")}>
                  <AnimatedNumber value={tabs.length} />
                  <Icon as={ChevronDown} className="duration-moderate-01 ease-productive group-aria-expanded:rotate-180" />
                </Button>
              </MenuTrigger>
            </Tooltip>
            <MenuContent align="end" className="max-h-96 max-w-80 overflow-y-auto">
              <MenuRadioGroup value={value} onValueChange={onValueChange}>
                {tabs.map((t) => (
                  <MenuRadioItem key={t.id} value={t.id} disabled={leaving.has(t.id)}>
                    <span className="min-w-0 flex-1 truncate">{t.title}</span>
                    {t.status && (
                      <StatusIndicator kind={t.status.kind} size="sm" className="shrink-0">
                        <span className="sr-only">{t.status.label}</span>
                      </StatusIndicator>
                    )}
                  </MenuRadioItem>
                ))}
              </MenuRadioGroup>
            </MenuContent>
          </Menu>
        </div>
      </div>

      {actions && <div className="mb-1.5 flex shrink-0 items-center gap-0.5">{actions}</div>}
      <span aria-live="polite" className="sr-only">{announcement}</span>
    </div>
  )

  const sheet = "relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-border-subtle bg-layer-1 outline-none"
  const page = "flex min-h-0 flex-1 flex-col overflow-y-auto"
  return (
    <TabsPrimitive.Root value={value ?? ""} onValueChange={onValueChange} activationMode="automatic" className={cn("flex min-h-0 min-w-0 flex-col", className)}>
      {strip}
      {value ? (
        <TabsPrimitive.Content value={value} className={sheet}>
          <div key={value} className={cn(page, "animate-enter-fade")}>{children}</div>
        </TabsPrimitive.Content>
      ) : (
        <div className={sheet}>
          <div className={page}>{children}</div>
        </div>
      )}
    </TabsPrimitive.Root>
  )
}
