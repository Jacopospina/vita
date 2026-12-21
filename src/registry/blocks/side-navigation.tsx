import * as React from "react"
import type { IconType } from "@/registry/icons"
import { ChevronLeft, ChevronRight, Logout, UserAvatar } from "@/registry/icons"
import { cn } from "@/registry/lib/utils"
import { Icon } from "@/registry/ui/icon"
import { IconPlaceholder } from "@/registry/ui/icon-placeholder"
import { Truncate } from "@/registry/ui/truncate"
import { Avatar } from "@/registry/ui/avatar"
import { Separator } from "@/registry/ui/separator"
import { SideNavItem, sideNavRow, sideNavTileInset, useCloseNav } from "@/registry/ui/ui-shell"
import { Popover, PopoverTrigger, PopoverContent, PopoverClose } from "@/registry/ui/popover"
import { ContentSwitcher } from "@/registry/ui/content-switcher"

/**
 * SideNavigation, a side nav that goes one level deeper in place: a group's row opens its first page and slides its
 * own pages in, and the level's top row slides back. The account sits at the foot. Goes inside LeftPanel; two levels at most.
 * Every area is one page → SideNavItem rows. The rail, or groups used side by side → SideNavMenu.
 */
export interface SideNavigationLink {
  id: string
  label: string
  href: string
  icon?: IconType
  /** At the row's end: a Counter for what's waiting there, a Tag. */
  badge?: React.ReactNode
}

export interface SideNavigationGroup {
  id: string
  label: string
  icon?: IconType
  /** Before the chevron: a Counter for what's left in it, like finishing setup. */
  badge?: React.ReactNode
  /** The pages its level shows. */
  items: SideNavigationLink[]
}

export interface SideNavigationSection {
  /** A small header over the rows ("Workspace"). */
  title?: string
  items: (SideNavigationLink | SideNavigationGroup)[]
}

export interface SideNavigationAccount {
  name: string
  /** The first line of the menu: which account is signed in. */
  email?: string
  /** A photo; initials while it loads or without one. */
  avatar?: string
}

export type SideNavigationTheme = "auto" | "light" | "dark"

const themes: { value: SideNavigationTheme; label: string }[] = [
  { value: "auto", label: "Auto" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
]

const isGroup = (e: SideNavigationLink | SideNavigationGroup): e is SideNavigationGroup => "items" in e

/** One page doesn't earn a level: the group shows as a link to it, under the group's own name. */
const asEntry = (e: SideNavigationLink | SideNavigationGroup) =>
  isGroup(e) && e.items.length === 1
    ? { ...e.items[0], label: e.label, icon: e.icon ?? e.items[0].icon, badge: e.badge ?? e.items[0].badge }
    : e

/** A section's rows. A group with no pages has no first page to open, so it gets no row. */
const rowsOf = (s: SideNavigationSection) => s.items.filter((e) => !isGroup(e) || e.items.length > 0).map(asEntry)

const row = cn(sideNavRow, "w-full text-left")

/** ⌘-, Ctrl-, Shift- and Alt-clicks keep the browser's own meaning, like opening a new tab. */
const plain = (e: React.MouseEvent) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey

/** A sequence is six beats at most: later rows share the sixth. */
const beats = ["[--beat:0]", "[--beat:1]", "[--beat:2]", "[--beat:3]", "[--beat:4]", "[--beat:5]"]

export function SideNavigation({ sections, current, onNavigate, account, theme = "auto", onThemeChange, onAccount, onLogOut, className }: {
  sections: SideNavigationSection[]
  /** The current page's id: its row is marked, and the level that holds it is the one shown. */
  current?: string
  /** Routes in the app instead of loading the href. Plain clicks only: ⌘-click still opens a new tab. */
  onNavigate?: (link: SideNavigationLink) => void
  account?: SideNavigationAccount
  theme?: SideNavigationTheme
  onThemeChange?: (theme: SideNavigationTheme) => void
  onAccount?: () => void
  onLogOut?: () => void
  className?: string
}) {
  const groups = sections.flatMap(rowsOf).filter(isGroup)
  const levelOf = (id?: string) => groups.find((g) => g.items.some((i) => i.id === id))?.id ?? null
  const [level, setLevel] = React.useState(() => levelOf(current))
  // A new current page brings its level into view.
  const [seen, setSeen] = React.useState(current)
  if (current !== seen) {
    setSeen(current)
    setLevel(levelOf(current))
  }
  const shown = groups.some((g) => g.id === level) ? level : null

  const els = React.useRef(new Map<string, HTMLElement>())
  const keep = (key: string) => (el: HTMLElement | null) => { if (el) els.current.set(key, el); else els.current.delete(key) }
  const focusNext = React.useRef<string | null>(null)
  React.useEffect(() => {
    if (!focusNext.current) return
    els.current.get(focusNext.current)?.focus({ preventScroll: true })
    focusNext.current = null
  }, [shown])

  const open = (id: string) => { focusNext.current = `back:${id}`; setLevel(id) }
  const back = (id: string) => { focusNext.current = `row:${id}`; setLevel(null) }
  const closeNav = useCloseNav()

  const link = (l: SideNavigationLink, main?: boolean) => (
    <SideNavItem
      href={l.href}
      icon={l.icon}
      tile={main}
      badge={l.badge}
      active={l.id === current}
      onClick={(e) => {
        if (!onNavigate || !plain(e)) return
        e.preventDefault()
        onNavigate(l)
      }}
    >
      {l.label}
    </SideNavItem>
  )

  const sectionStart = sections.map((_, i) => sections.slice(0, i).reduce((n, s) => n + (s.title ? 1 : 0) + rowsOf(s).length, 0))

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", className)}>
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <Level on={shown === null} from="left">
          {sections.map((s, si) => {
            const first = sectionStart[si] + (s.title ? 1 : 0)
            return (
              <div key={s.title ?? si} className="flex flex-col gap-px pt-2 first:pt-0">
                {s.title && (
                  <Beat i={sectionStart[si]} from="left">
                    <p className="flex h-8 items-end px-2.5 pb-1 text-footnote font-semibold text-muted-foreground">{s.title}</p>
                  </Beat>
                )}
                {rowsOf(s).map((e, n) => {
                  if (!isGroup(e)) return <Beat key={e.id} i={first + n} from="left">{link(e, true)}</Beat>
                  // A group isn't a page: it opens its first one, so its row is never marked.
                  const page = e.items[0]
                  return (
                    <Beat key={e.id} i={first + n} from="left">
                      <a
                        ref={keep(`row:${e.id}`)}
                        href={page.href}
                        onClick={(ev) => {
                          if (!plain(ev)) return
                          open(e.id)
                          // Already on its first page: nothing to load, so the phone menu stays open on the list.
                          if (page.id === current) {
                            ev.preventDefault()
                            return
                          }
                          closeNav()
                          if (!onNavigate) return
                          ev.preventDefault()
                          onNavigate(page)
                        }}
                        className={cn("group/go relative", row, e.icon && sideNavTileInset)}
                      >
                        {e.icon && <IconPlaceholder icon={e.icon} tone="brand" size="sm" />}
                        <Truncate mode="ticker" className="flex-1">{e.label}</Truncate>
                        <span className="flex shrink-0 items-center gap-1">
                          {e.badge}
                          <Icon as={ChevronRight} className="text-muted-foreground duration-fast-02 group-hover/go:translate-x-0.5" />
                        </span>
                      </a>
                    </Beat>
                  )
                })}
              </div>
            )
          })}
        </Level>
        {groups.map((g) => (
          <Level key={g.id} on={shown === g.id} from="right">
            <Beat i={0} from="right">
              <button
                ref={keep(`back:${g.id}`)}
                type="button"
                aria-label={`${g.label}, back to main menu`}
                onClick={() => back(g.id)}
                // It hugs its words: hover and press reach only as far as ‹ and the name, never across the nav.
                className={cn("group/back mb-1 font-semibold", sideNavRow, "w-fit max-w-full text-left")}
              >
                <Icon as={ChevronLeft} className="text-muted-foreground duration-fast-02 group-hover/back:-translate-x-0.5" />
                <Truncate mode="ticker" className="min-w-0">{g.label}</Truncate>
              </button>
            </Beat>
            <div className="flex flex-col gap-px">
              {g.items.map((l, n) => <Beat key={l.id} i={n + 1} from="right">{link(l)}</Beat>)}
            </div>
          </Level>
        ))}
      </div>
      {account && <AccountMenu account={account} theme={theme} onThemeChange={onThemeChange} onAccount={onAccount} onLogOut={onLogOut} />}
    </div>
  )
}

/** Inert, not hidden: a hidden level can't take focus on the frame it appears, and focus moves to its back row at once. */
function Level({ on, from, children }: { on: boolean; from: "left" | "right"; children: React.ReactNode }) {
  return (
    <div
      inert={!on || undefined}
      data-shown={on || undefined}
      className={cn(
        "group/level absolute inset-0 flex flex-col duration-moderate-02",
        on ? "translate-x-0 overflow-y-auto ease-expressive" : "overflow-hidden ease-productive-exit",
        !on && (from === "left" ? "motion-safe:-translate-x-1/4" : "motion-safe:translate-x-1/4"),
      )}
    >
      {children}
    </div>
  )
}

/** Leaving rows finish before arriving rows start, so two lists never mix. Reduced motion: no travel, no stagger. */
function Beat({ i, from, children }: { i: number; from: "left" | "right"; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "flex flex-col opacity-0 duration-fast-01 ease-productive-exit motion-reduce:[--beat:0]",
        beats[Math.min(i, beats.length - 1)],
        from === "left" ? "motion-safe:-translate-x-2" : "motion-safe:translate-x-2",
        "[transition-delay:calc(var(--beat)*10ms*var(--vita-motion-scale))]",
        "group-data-[shown]/level:translate-x-0 group-data-[shown]/level:opacity-100 group-data-[shown]/level:duration-moderate-01 group-data-[shown]/level:ease-expressive",
        "group-data-[shown]/level:[transition-delay:calc(var(--vita-duration-fast-02)+var(--beat)*30ms*var(--vita-motion-scale))]",
      )}
    >
      {children}
    </div>
  )
}

const item = "flex h-control-md w-full shrink-0 items-center gap-2 rounded-inner-1.5 px-2.5 text-left text-body text-foreground duration-fast-02 hover:bg-hover focus-ring-inset"

/**
 * A popover, not a menu: the theme switcher needs Tab and the arrow keys, which a menu takes over. Log out doesn't
 * confirm: logging back in restores everything saved.
 */
function AccountMenu({ account, theme, onThemeChange, onAccount, onLogOut }: {
  account: SideNavigationAccount
  theme: SideNavigationTheme
  onThemeChange?: (theme: SideNavigationTheme) => void
  onAccount?: () => void
  onLogOut?: () => void
}) {
  return (
    <div className="mt-2 shrink-0 border-t border-divider pt-2">
      <Popover>
        <PopoverTrigger asChild>
          <button type="button" className={cn(row, sideNavTileInset, "h-control-lg data-[state=open]:bg-active")}>
            {/* Centred on the tiles above (both 24px), with the rows' own gap before the name. */}
            <span aria-hidden className="flex">
              <Avatar name={account.name} src={account.avatar} size="sm" />
            </span>
            <span className="min-w-0 flex-1 truncate">{account.name}</span>
          </button>
        </PopoverTrigger>
        <PopoverContent side="top" sideOffset={4} aria-label="Account" className="flex w-(--radix-popover-trigger-width) flex-col p-1.5">
          {account.email && <p className="truncate px-2.5 pt-2 pb-1 text-caption font-medium text-helper">{account.email}</p>}
          {onAccount && (
            <PopoverClose asChild>
              <button type="button" onClick={onAccount} className={item}>
                <Icon as={UserAvatar} />
                Account
              </button>
            </PopoverClose>
          )}
          {/* The theme changes at once and the menu stays open, so people can compare. */}
          {onThemeChange && (
            <ContentSwitcher label="Theme" items={themes} value={theme} onValueChange={(v) => { const t = themes.find((x) => x.value === v); if (t) onThemeChange(t.value) }} className="my-1 w-full" />
          )}
          {onLogOut && (
            <>
              <Separator className="mx-2.5 my-1.5 w-auto bg-divider" />
              <PopoverClose asChild>
                <button type="button" onClick={onLogOut} className={cn(item, "text-error-foreground [--vita-ring:var(--vita-error)] hover:bg-error hover:text-on-color")}>
                  <Icon as={Logout} />
                  Log out
                </button>
              </PopoverClose>
            </>
          )}
        </PopoverContent>
      </Popover>
    </div>
  )
}
