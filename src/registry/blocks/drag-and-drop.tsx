import * as React from "react"
import { createPortal } from "react-dom"
import { Add } from "@/registry/icons"
import type { IconType } from "@/registry/icons"
import { cn, motionMs, EASE_PRODUCTIVE } from "@/registry/lib/utils"
import { IconPlaceholder } from "@/registry/ui/icon-placeholder"
import { Tag } from "@/registry/ui/tag"
import { MenuItem, MenuSub, MenuSubContent, MenuSubTrigger } from "@/registry/ui/menu"
import { toast } from "@/registry/ui/notification"
import { gotcha } from "@/registry/ui/gotcha"
import { useCoarsePointer } from "@/registry/hooks/use-media"
import { useDropTarget } from "@/registry/hooks/use-drop-target"

/**
 * Drag and drop, carry a resource (a record, a thread, a file, a rate) to where it's needed. Never loose text.
 *   useDragResource / DragSource → makes a row or card something people pick up
 *   DropZone                     → a place that takes it; while a drag it accepts is on, it says in words what the drop does
 *   SendToMenu / useDropActions  → the same drops as menu actions, for the keyboard, touch and screen readers (required)
 *   sendTo                       → runs one drop: the action, then the toast with Undo
 * While a drag is on, only the zones that accept it light up; a compact chip (icon and name) follows the pointer.
 * The payload travels as a typed resource under its own MIME type, so a drop also works between app regions and windows.
 * For files from the desktop, use FileUploader; to reorder a list, move rows with the keyboard and FLIP instead.
 */

/** The MIME type a resource travels under: JSON of a DragResource. */
export const RESOURCE_TYPE = "application/vnd.vita.resource+json"
/** A second, empty type names the kind, because a drag's data is unreadable until the drop but its types are not. */
const KIND_PREFIX = "application/vnd.vita.kind."

export interface DragResource {
  /** What it is, in lower case: "rate", "thread", "file", "record", "ticket". Zones accept by kind. */
  kind: string
  id: string
  /** Its name, as people know it: "Poznań → Daventry". The chip, the toast and announcements use it. */
  label: string
  /** One line under the name in the chip: "PL-GB-07 · €2,180". */
  detail?: string
  /** A link to it. Dropped outside the product (another app, the desktop), the drag carries this link. */
  href?: string
}

/** What undoes a drop. Return one from `onDrop` and the toast offers Undo. */
export type Undo = () => void

export interface DropAction {
  /** Stable id: the same action on two zones is listed once in the Send to menu. */
  id: string
  /** The kinds it takes. */
  accepts: readonly string[]
  /** What the drop does, as a verb phrase: "Quote this rate in your reply". Shown on the zone while it can take the drag. */
  label: string
  /** Where it goes, in one or two words, for the Send to menu: "Reply", "Draft", "New tab". */
  destination: string
  /** What happened, past tense, five words at most: "Rate quoted in your reply". The toast's title. */
  done: string
  /** A line under the label on a standalone zone: what exactly it adds. */
  detail?: string | ((resource: DragResource) => string)
  icon?: IconType
  /** The browser's cursor over the zone. Default copy: the resource stays where it was. */
  effect?: "copy" | "move" | "link"
  /** Runs the action. Return an Undo and the toast offers it. Throw, and no toast shows: say what failed next to the zone. */
  onDrop: (resource: DragResource) => void | Undo | Promise<void | Undo>
}

/* ---------------- one store per page ---------------- */

interface Drag {
  kind: string
  /** Null for a drag from another window: its data is only readable on drop. */
  resource: DragResource | null
  icon?: IconType
  source?: string
  /** Where it was picked up, for the way back when it's put down nowhere. */
  home?: () => DOMRect | undefined
}
interface Zone {
  action: () => DropAction
}
type Outcome = "drop" | "cancel"
interface DragState {
  drag: Drag | null
  over: string | null
}
interface Store {
  state: DragState
  zones: Map<string, Zone>
  zonesVersion: number
  listeners: Set<() => void>
  /** The pointer, outside React: the chip follows it without a render per move. */
  pointer: { x: number; y: number; inside: boolean }
  moves: Set<() => void>
  last: { outcome: Outcome; source?: string; home?: DOMRect } | null
  externalTimer: number
  insideTimer: number
  installed: boolean
}
const g = globalThis as typeof globalThis & { __vitaDrag?: Store }
const store: Store = (g.__vitaDrag ??= {
  state: { drag: null, over: null },
  zones: new Map(),
  zonesVersion: 0,
  listeners: new Set(),
  pointer: { x: 0, y: 0, inside: false },
  moves: new Set(),
  last: null,
  externalTimer: 0,
  insideTimer: 0,
  installed: false,
})
const emit = () => store.listeners.forEach((l) => l())
const subscribe = (l: () => void) => {
  store.listeners.add(l)
  return () => {
    store.listeners.delete(l)
  }
}
function setState(next: Partial<DragState>) {
  store.state = { ...store.state, ...next }
  emit()
}
/** `native`: a browser drag, which reports the pointer every few hundred milliseconds even while it rests. */
function movePointer(x: number, y: number, native = false) {
  store.pointer = { x, y, inside: true }
  window.clearTimeout(store.insideTimer)
  // Outside the window the browser stops reporting the pointer: the chip waits, hidden, until it's back.
  if (native) store.insideTimer = window.setTimeout(leaveWindow, 1000)
  store.moves.forEach((m) => m())
}
function leaveWindow() {
  window.clearTimeout(store.insideTimer)
  store.pointer = { ...store.pointer, inside: false }
  store.moves.forEach((m) => m())
  endExternal()
}

const kindType = (kind: string) => KIND_PREFIX + kind.toLowerCase()
const kindOf = (types: readonly string[]) => types.find((t) => t.startsWith(KIND_PREFIX))?.slice(KIND_PREFIX.length) ?? null
const acceptsKind = (action: DropAction, kind: string | null) => !!kind && action.accepts.some((k) => k.toLowerCase() === kind)
const zoneOf = (el: Element | null | undefined) => el?.closest?.<HTMLElement>("[data-vita-drop-zone]")?.dataset.vitaDropZone ?? null
const actionFor = (zone: string | null) => (zone ? store.zones.get(zone)?.action() : undefined)
const zoneTakes = (zone: string | null, kind: string | null) => {
  const action = actionFor(zone)
  return !!action && acceptsKind(action, kind)
}

/* ---------------- what a screen reader hears ---------------- */

let region: HTMLElement | null = null
/** Says the drag's state once, politely: picked up, over a zone, put back. */
function announce(text: string) {
  if (typeof document === "undefined") return
  if (!region?.isConnected) {
    region = document.createElement("div")
    region.setAttribute("role", "status")
    region.setAttribute("aria-live", "polite")
    region.className = "sr-only"
    document.body.append(region)
  }
  const el = region
  el.textContent = ""
  window.setTimeout(() => {
    el.textContent = text
  }, 30)
}

const places = (kind: string) => actionsFor(kind).map((a) => a.destination)
function announcePickUp(label: string, kind: string) {
  const where = places(kind)
  announce(where.length ? `Picked up ${label}. ${where.length === 1 ? "1 place takes" : `${where.length} places take`} it: ${where.join(", ")}.` : `Picked up ${label}. Nothing here takes it.`)
}
function setOver(zone: string | null) {
  if (store.state.over === zone) return
  setState({ over: zone })
  const action = actionFor(zone)
  if (action) announce(`${action.label}. Release to drop.`)
}

/* ---------------- the page's own listeners ---------------- */

/**
 * Installed once. Tracks the pointer for the chip; notices a drag that came from another window (its zones light up
 * too); and keeps a resource out of everything that isn't a zone for its kind, so a text field never takes it as text.
 */
function install() {
  if (store.installed || typeof window === "undefined") return
  store.installed = true
  const watch = (e: DragEvent) => {
    const types = Array.from(e.dataTransfer?.types ?? [])
    if (!types.includes(RESOURCE_TYPE)) return
    const kind = kindOf(types)
    if (!store.state.drag && kind) {
      setState({ drag: { kind, resource: null } })
      announce(`A ${kind} from another window. ${places(kind).length} places here take it.`)
    }
    if (store.state.drag && !store.state.drag.source) {
      // A drag from elsewhere has no dragend here: it's over once the browser stops reporting it.
      window.clearTimeout(store.externalTimer)
      store.externalTimer = window.setTimeout(endExternal, 1200)
    }
    movePointer(e.clientX, e.clientY, true)
    if (e.type === "dragover" && !zoneTakes(zoneOf(e.target as Element | null), kind)) {
      e.preventDefault()
      if (e.dataTransfer) e.dataTransfer.dropEffect = "none"
    }
  }
  window.addEventListener("dragenter", watch, true)
  window.addEventListener("dragover", watch, true)
  // The zone's own drop runs first; only then does a drag from another window end here.
  window.addEventListener("drop", () => window.setTimeout(endExternal, 0), true)
  window.addEventListener(
    "dragleave",
    (e) => {
      // Only a leave at the window's edge: some browsers report every leave without a related target.
      const edge = e.clientX <= 0 || e.clientY <= 0 || e.clientX >= window.innerWidth || e.clientY >= window.innerHeight
      if (!e.relatedTarget && edge && store.state.drag) leaveWindow()
    },
    true,
  )
}
function endExternal() {
  if (store.state.drag && !store.state.drag.source) setState({ drag: null, over: null })
}

function begin(drag: Drag, x: number, y: number) {
  install()
  store.last = null
  store.pointer = { x, y, inside: true }
  setState({ drag, over: null })
  if (drag.resource) announcePickUp(drag.resource.label, drag.kind)
}
function end(outcome: Outcome) {
  const drag = store.state.drag
  if (!drag) return
  store.last = { outcome, source: drag.source, home: drag.home?.() }
  if (outcome === "cancel" && drag.resource) announce(`${drag.resource.label} put back.`)
  setState({ drag: null, over: null })
}

/* ---------------- running a drop ---------------- */

/**
 * sendTo(action, resource), runs one drop, the same way from a zone and from the Send to menu: the action, then
 * Vita's toast saying what happened, with Undo for 8 seconds when the action returns one.
 */
export async function sendTo(action: DropAction, resource: DragResource) {
  const undo = await action.onDrop(resource)
  const id: number = toast({
    kind: "success",
    title: action.done,
    subtitle: resource.label,
    duration: undo ? 8000 : undefined,
    action: undo
      ? {
          label: "Undo",
          onClick: () => {
            undo()
            toast.dismiss(id)
            gotcha("Undone")
          },
        }
      : undefined,
  })
}

/* ---------------- the drag source ---------------- */

// A transparent pixel replaces the browser's own snapshot: Vita's chip follows the pointer instead.
let blank: HTMLImageElement | null = null
const blankImage = () => {
  if (!blank && typeof Image !== "undefined") {
    blank = new Image()
    blank.src = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
  }
  return blank
}

/** Holding this long lifts it under a finger; a shorter touch is a tap. */
const HOLD_MS = 300
/** Moving this far before the hold is a scroll, not a lift. */
const SLOP = 8

/** The lifted look of the thing being carried: it stays in place, faded, with a dashed outline. */
export const dragSourceClass =
  "outline-2 outline-offset-0 outline-dashed outline-transparent duration-moderate-01 ease-spring touch-pan-y data-[lifted]:opacity-60 data-[lifted]:outline-border-strong"

export interface DragSourceOptions {
  /** The kind's glyph, shown in the chip. */
  icon?: IconType
  disabled?: boolean
}

/**
 * useDragResource(resource, { icon }), makes any element something people pick up: spread `sourceProps` on it, add
 * `dragSourceClass` to its classes, and render `chip` once beside it (it portals to the page). A mouse drags at once;
 * a finger holds, then slides.
 */
export function useDragResource(resource: DragResource, { icon, disabled }: DragSourceOptions = {}) {
  const id = React.useId()
  const coarse = useCoarsePointer()
  const state = React.useSyncExternalStore(subscribe, () => store.state, () => store.state)
  const dragging = state.drag?.source === id
  const latest = React.useRef(resource)
  React.useLayoutEffect(() => {
    latest.current = resource
  })
  const el = React.useRef<HTMLElement | null>(null)
  const hold = React.useRef<{ pointer: number; x: number; y: number; timer: number; held: boolean } | null>(null)
  const swallowClick = React.useRef(false)

  // While a finger carries it, the page must not scroll under it.
  const ref = React.useCallback((node: HTMLElement | null) => {
    const stop = (e: TouchEvent) => {
      if (hold.current?.held) e.preventDefault()
    }
    el.current?.removeEventListener("touchmove", stop)
    el.current = node
    node?.addEventListener("touchmove", stop, { passive: false })
  }, [])

  const lift = (x: number, y: number) =>
    begin({ kind: latest.current.kind.toLowerCase(), resource: latest.current, icon, source: id, home: () => el.current?.getBoundingClientRect() }, x, y)

  const endHold = (target: HTMLElement) => {
    const h = hold.current
    if (!h) return
    window.clearTimeout(h.timer)
    if (h.held) {
      try {
        target.releasePointerCapture(h.pointer)
      } catch {
        /* already released */
      }
    }
    hold.current = null
  }

  const sourceProps = {
    ref,
    draggable: !disabled && !coarse,
    "data-draggable": disabled ? undefined : "",
    "data-lifted": dragging ? "" : undefined,
    onDragStart: (e: React.DragEvent<HTMLElement>) => {
      if (disabled) return e.preventDefault()
      e.stopPropagation()
      const r = latest.current
      const dt = e.dataTransfer
      dt.setData(RESOURCE_TYPE, JSON.stringify(r))
      dt.setData(kindType(r.kind), "")
      if (r.href) {
        dt.setData("text/uri-list", r.href)
        dt.setData("text/plain", r.href)
      }
      dt.effectAllowed = "all"
      const img = blankImage()
      if (img) dt.setDragImage?.(img, 0, 0)
      lift(e.clientX, e.clientY)
    },
    onDragEnd: (e: React.DragEvent<HTMLElement>) => {
      if (store.state.drag?.source !== id) return
      end(e.dataTransfer?.dropEffect === "none" ? "cancel" : "drop")
    },
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      if (disabled || e.pointerType !== "touch" || e.button !== 0) return
      const target = e.currentTarget
      const pointer = e.pointerId
      const timer = window.setTimeout(() => {
        const h = hold.current
        if (!h || h.pointer !== pointer) return
        h.held = true
        swallowClick.current = true
        try {
          target.setPointerCapture(pointer)
        } catch {
          /* the finger may already be gone */
        }
        lift(h.x, h.y)
      }, HOLD_MS)
      hold.current = { pointer, x: e.clientX, y: e.clientY, timer, held: false }
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      const h = hold.current
      if (!h || h.pointer !== e.pointerId) return
      if (!h.held) {
        if (Math.abs(e.clientX - h.x) > SLOP || Math.abs(e.clientY - h.y) > SLOP) endHold(e.currentTarget)
        return
      }
      movePointer(e.clientX, e.clientY)
      const zone = zoneOf(document.elementFromPoint(e.clientX, e.clientY))
      setOver(zoneTakes(zone, store.state.drag?.kind ?? null) ? zone : null)
    },
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
      const h = hold.current
      if (!h || h.pointer !== e.pointerId) return
      const held = h.held
      endHold(e.currentTarget)
      if (!held) return
      const action = actionFor(store.state.over)
      end(action ? "drop" : "cancel")
      if (action) void sendTo(action, latest.current)
    },
    onPointerCancel: (e: React.PointerEvent<HTMLElement>) => {
      const held = hold.current?.held
      endHold(e.currentTarget)
      if (held) end("cancel")
    },
    onContextMenu: (e: React.MouseEvent<HTMLElement>) => {
      if (hold.current?.held || dragging) e.preventDefault()
    },
    onClickCapture: (e: React.MouseEvent<HTMLElement>) => {
      if (!swallowClick.current) return
      swallowClick.current = false
      e.preventDefault()
      e.stopPropagation()
    },
  }

  const chip = <FloatingChip source={id} />
  return { dragging, sourceProps, chip }
}

/** DragSource, the wrapper form of useDragResource: everything inside it is picked up as one resource. */
export function DragSource({ resource, icon, disabled, className, children }: { resource: DragResource; className?: string; children: React.ReactNode } & DragSourceOptions) {
  const { sourceProps, chip } = useDragResource(resource, { icon, disabled })
  return (
    <div {...sourceProps} className={cn(dragSourceClass, "rounded-lg", className)}>
      {children}
      {chip}
    </div>
  )
}

/* ---------------- the chip ---------------- */

/**
 * DragChip, what follows the pointer: the kind's glyph and the thing's name, tilted a little as if held. Solid, like the
 * gotcha on the same pointer layer: glass would be unreadable over the content it crosses and re-blurs on every move.
 */
export function DragChip({ icon, label, detail, className }: { icon?: IconType; label: string; detail?: string; className?: string }) {
  return (
    // Tilted, its text is placed by its exact outlines in greyscale: snapped to the pixel grid as if level, a tilted
    // line's glyphs step unevenly. The browser already covers its edges exactly; a page cannot choose more samples.
    <div className={cn("flex w-fit max-w-72 -rotate-2 items-center gap-2.5 squircle border border-border-subtle bg-raised py-2 pr-3 pl-2 text-foreground shadow-floating antialiased [text-rendering:geometricPrecision]", className)}>
      <IconPlaceholder icon={icon ?? Add} tone="brand" size="sm" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-footnote font-semibold">{label}</span>
        {detail && <span className="truncate text-caption text-muted-foreground">{detail}</span>}
      </span>
    </div>
  )
}

/** Just right of the pointer, its middle level with it, clear of the cursor's arrow. */
const OFFSET_X = 14

function FloatingChip({ source }: { source: string }) {
  const state = React.useSyncExternalStore(subscribe, () => store.state, () => store.state)
  const mine = state.drag?.source === source ? state.drag : null
  // The last drag stays on screen for its exit: into the zone (it shrinks away) or back to where it came from.
  const [shown, setShown] = React.useState<Drag | null>(null)
  const [leaving, setLeaving] = React.useState<{ outcome: Outcome; home?: DOMRect } | null>(null)
  const layer = React.useRef<HTMLDivElement>(null)
  const body = React.useRef<HTMLDivElement>(null)
  if (mine && shown !== mine) {
    setShown(mine)
    setLeaving(null)
  } else if (!mine && shown && !leaving) {
    const last = store.last?.source === source ? store.last : null
    setLeaving({ outcome: last?.outcome ?? "drop", home: last?.home })
  }

  React.useEffect(() => {
    if (!leaving) return
    const el = layer.current
    const ms = motionMs(240)
    if (leaving.outcome === "cancel" && el && leaving.home && ms) {
      const to = `${Math.round(leaving.home.left)}px ${Math.round(leaving.home.top)}px`
      el.animate?.([{ translate: el.style.translate }, { translate: to, opacity: 0 }], { duration: ms, easing: EASE_PRODUCTIVE, fill: "forwards" })
    }
    const t = window.setTimeout(() => {
      setShown(null)
      setLeaving(null)
    }, Math.max(ms, motionMs(110)) + 20)
    return () => window.clearTimeout(t)
  }, [leaving])

  React.useLayoutEffect(() => {
    if (!shown || leaving) return
    const place = () => {
      const el = layer.current
      if (!el) return
      const { x, y, inside } = store.pointer
      const h = body.current?.offsetHeight ?? 0
      el.style.translate = `${Math.round(x + OFFSET_X)}px ${Math.round(y - h / 2)}px`
      el.toggleAttribute("data-outside", !inside)
    }
    place()
    store.moves.add(place)
    return () => {
      store.moves.delete(place)
    }
  }, [shown, leaving])

  if (!shown?.resource || typeof document === "undefined") return null
  return createPortal(
    // `translate`, never transform, positions it: the entrance scales with transform, and the position must never glide.
    <div ref={layer} aria-hidden className="group/chip pointer-events-none fixed top-0 left-0 z-70 transition-none">
      <div ref={body} className={cn("duration-fast-02 group-data-[outside]/chip:opacity-0", leaving?.outcome === "drop" ? "animate-exit-scale" : leaving ? "opacity-0" : "animate-chip-in")}>
        <DragChip icon={shown.icon} label={shown.resource.label} detail={shown.resource.detail} />
      </div>
    </div>,
    document.body,
  )
}

/* ---------------- the zones ---------------- */

/**
 * DropZone, a place that takes a dropped resource. With children it wraps what's already there (the draft, a ticket,
 * a folder) and, while a drag it accepts is on, outlines it and says what the drop does in a tag on its edge. Without
 * children it is a zone that exists only during the drag (a bar over the bottom of a panel): place it absolutely, it
 * never pushes the content. Zones that don't accept the drag stay as they are. Every zone is in the Send to menu.
 */
export function DropZone({ action, state: forced, children, className }: {
  action: DropAction
  /** Controlled state, for a drag your own code runs (a board's drag library) or a still preview. Leave it out otherwise. */
  state?: "idle" | "ready" | "over"
  children?: React.ReactNode
  className?: string
}) {
  const id = React.useId()
  const latest = React.useRef(action)
  React.useLayoutEffect(() => {
    latest.current = action
  })
  const { drag, over: overZone } = React.useSyncExternalStore(subscribe, () => store.state, () => store.state)

  React.useEffect(() => {
    install()
    store.zones.set(id, { action: () => latest.current })
    store.zonesVersion += 1
    emit()
    return () => {
      store.zones.delete(id)
      store.zonesVersion += 1
      emit()
    }
  }, [id])

  const target = useDropTarget({
    accepts: (types) => types.includes(RESOURCE_TYPE) && acceptsKind(latest.current, kindOf(types)),
    effect: action.effect,
    onDrop: (data) => {
      try {
        const resource = JSON.parse(data.getData(RESOURCE_TYPE)) as DragResource
        if (resource?.id && resource.kind) void sendTo(latest.current, resource)
      } catch {
        /* not a resource after all */
      }
    },
  })

  React.useEffect(() => {
    if (target.over) setOver(id)
    else if (store.state.over === id) setOver(null)
  }, [target.over, id])

  const live = drag && acceptsKind(action, drag.kind) ? (overZone === id || target.over ? "over" : "ready") : "idle"
  const state = forced ?? live
  const ready = state !== "idle"
  const over = state === "over"
  const detail = typeof action.detail === "function" ? (drag?.resource ? action.detail(drag.resource) : undefined) : action.detail

  if (children !== undefined)
    return (
      <div
        data-vita-drop-zone={id}
        data-drop-state={state}
        {...target.props}
        className={cn(
          "relative rounded-lg outline-2 outline-offset-4 outline-dashed outline-transparent duration-moderate-01 ease-spring",
          ready && "bg-primary-subtle/40 outline-primary/50",
          over && "bg-primary-subtle outline-offset-2 outline-primary",
          className,
        )}
      >
        {children}
        <Tag
          tone="brand"
          icon={action.icon}
          aria-hidden={!ready}
          className={cn("pointer-events-none absolute -top-3 right-3 scale-95 opacity-0 shadow-raised duration-moderate-01 ease-spring", ready && "scale-100 opacity-100", over && "bg-primary text-primary-foreground")}
        >
          {action.label}
        </Tag>
      </div>
    )

  return (
    <div
      data-vita-drop-zone={id}
      data-drop-state={state}
      aria-hidden={!ready}
      inert={!ready}
      {...target.props}
      className={cn(
        "flex items-center gap-3 squircle bg-raised p-3 outline-2 outline-offset-0 outline-dashed outline-primary/50 duration-moderate-01 ease-spring",
        ready ? "visible translate-y-0 scale-100 opacity-100" : "invisible translate-y-2 scale-98 opacity-0",
        over && "bg-primary-subtle outline-primary",
        className,
      )}
    >
      <IconPlaceholder icon={action.icon ?? Add} tone="brand" size="md" className={cn(over && "bg-primary text-primary-foreground")} />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-body font-semibold text-primary-subtle-foreground">{action.label}</span>
        {detail && <span className="truncate text-footnote text-muted-foreground">{detail}</span>}
      </span>
    </div>
  )
}

/* ---------------- the Send to menu ---------------- */

function actionsFor(kind: string, extra: readonly DropAction[] = []) {
  const seen = new Set<string>()
  const out: DropAction[] = []
  for (const a of [...[...store.zones.values()].map((z) => z.action()), ...extra]) {
    if (seen.has(a.id) || !acceptsKind(a, kind.toLowerCase())) continue
    seen.add(a.id)
    out.push(a)
  }
  return out
}

/**
 * useDropActions(kind, extra), every drop on the page that takes this kind (one per action id), plus any you pass
 * for places not on screen. For a context menu or your own list; SendToMenu is the ready-made one.
 */
export function useDropActions(kind: string, extra: readonly DropAction[] = []) {
  const version = React.useSyncExternalStore(subscribe, () => store.zonesVersion, () => 0)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return React.useMemo(() => actionsFor(kind, extra), [kind, extra, version])
}

/**
 * SendToMenu, the keyboard, touch and screen-reader path to every drop: a "Send to" sub-menu inside a row's Menu or
 * OverflowMenu, listing each place on the page that takes this resource. Choosing one runs the same drop.
 * Renders nothing when no place takes it.
 */
export function SendToMenu({ resource, actions: extra, label = "Send to" }: {
  resource: DragResource
  /** Places that aren't zones on screen (another app, a new tab). */
  actions?: readonly DropAction[]
  label?: string
}) {
  const actions = useDropActions(resource.kind, extra)
  if (!actions.length) return null
  // Icons are all or nothing within a menu group.
  const icons = actions.every((a) => a.icon)
  return (
    <MenuSub>
      <MenuSubTrigger>{label}</MenuSubTrigger>
      <MenuSubContent>
        {actions.map((a) => (
          <MenuItem key={a.id} icon={icons ? a.icon : undefined} onSelect={() => void sendTo(a, resource)}>
            {a.destination}
          </MenuItem>
        ))}
      </MenuSubContent>
    </MenuSub>
  )
}
