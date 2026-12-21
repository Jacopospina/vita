import * as React from "react"
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest"
import { render, cleanup, fireEvent, screen, within } from "@testing-library/react"
import { Bot, Document, Email, Flow } from "@/registry/icons"
import { DocumentTabs, type DocumentTab } from "@/registry/ui/document-tabs"
import { NewTab } from "@/registry/blocks/new-tab"
import { TooltipProvider } from "@/registry/ui/tooltip"
import { isMac } from "@/registry/hooks/use-shortcut"

// Reduced motion: tabs leave at once (jsdom has no Web Animations), so every outcome is synchronous.
const matchMedia = window.matchMedia
beforeEach(() => {
  window.matchMedia = ((q: string) => ({ matches: q.includes("reduce"), media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia
})
afterEach(() => {
  cleanup()
  window.matchMedia = matchMedia
})

const tabs: DocumentTab[] = [
  { id: "agent", title: "Support triage", icon: Bot },
  { id: "thread", title: "Refund for order 4821", icon: Email },
  { id: "file", title: "Escalation rules.md", icon: Document },
  { id: "run", title: "Nightly evaluation", icon: Flow, status: { kind: "in-progress", label: "Running" } },
]

function setup(props: Partial<React.ComponentProps<typeof DocumentTabs>> = {}) {
  const handlers = { onValueChange: vi.fn(), onClose: vi.fn(), onNew: vi.fn(), onReorder: vi.fn() }
  render(
    <TooltipProvider>
      <DocumentTabs tabs={tabs} value="thread" {...handlers} {...props}>
        <p>Page</p>
      </DocumentTabs>
    </TooltipProvider>,
  )
  return handlers
}

const tab = (name: string | RegExp) => screen.getByRole("tab", { name })
const closeOf = (el: HTMLElement) => el.querySelector<HTMLElement>("[data-close]")!
const mod = (key: string, extra: Partial<KeyboardEventInit> = {}) => fireEvent.keyDown(window, { key, metaKey: isMac, ctrlKey: !isMac, ...extra })

describe("DocumentTabs", () => {
  it("is a tablist whose front tab labels the sheet", () => {
    setup()
    expect(screen.getByRole("tablist", { name: "Open tabs" })).toBeTruthy()
    expect(tab("Refund for order 4821").getAttribute("aria-selected")).toBe("true")
    expect(within(screen.getByRole("tabpanel")).getByText("Page")).toBeTruthy()
  })

  it("reads a tab's status with its title", () => {
    setup()
    expect(tab(/^Nightly evaluation\s*Running$/)).toBeTruthy()
  })

  it("brings a tab forward when it's pressed", () => {
    const h = setup()
    fireEvent.mouseDown(tab("Escalation rules.md"), { button: 0 })
    expect(h.onValueChange).toHaveBeenCalledWith("file")
  })

  it("closes a quiet tab from its × without bringing it forward", () => {
    const h = setup()
    const close = closeOf(tab("Support triage"))
    fireEvent.mouseDown(close, { button: 0 })
    fireEvent.click(close)
    expect(h.onValueChange).not.toHaveBeenCalled()
    expect(h.onClose).toHaveBeenCalledWith("agent")
  })

  it("brings the right neighbour forward when the front tab closes, the left one at the end", () => {
    const h = setup()
    fireEvent.click(closeOf(tab("Refund for order 4821")))
    expect(h.onValueChange).toHaveBeenCalledWith("file")
    cleanup()
    const g = setup({ value: "run" })
    fireEvent.click(closeOf(tab(/^Nightly evaluation/)))
    expect(g.onValueChange).toHaveBeenCalledWith("file")
    expect(g.onClose).toHaveBeenCalledWith("run")
  })

  it("opens a new tab when the last one closes", () => {
    const h = setup({ tabs: [tabs[0]], value: "agent" })
    fireEvent.click(closeOf(tab("Support triage")))
    expect(h.onClose).toHaveBeenCalledWith("agent")
    expect(h.onNew).toHaveBeenCalledTimes(1)
  })

  it("closes on a middle click", () => {
    const h = setup()
    fireEvent(tab("Support triage"), new MouseEvent("auxclick", { bubbles: true, button: 1 }))
    expect(h.onClose).toHaveBeenCalledWith("agent")
  })

  it("answers ⌘T, ⌘W and ⌘1 to ⌘5", () => {
    const h = setup()
    mod("t")
    expect(h.onNew).toHaveBeenCalledTimes(1)
    mod("w")
    expect(h.onClose).toHaveBeenCalledWith("thread")
    mod("4")
    expect(h.onValueChange).toHaveBeenLastCalledWith("run")
  })

  it("leaves the shortcuts to another strip when told", () => {
    const h = setup({ shortcuts: false })
    mod("t")
    mod("w")
    mod("1")
    expect(h.onNew).not.toHaveBeenCalled()
    expect(h.onClose).not.toHaveBeenCalled()
    expect(h.onValueChange).not.toHaveBeenCalled()
  })

  it("moves the focused tab with Shift and an arrow, and says where it went", () => {
    const h = setup()
    fireEvent.keyDown(tab("Refund for order 4821"), { key: "ArrowRight", shiftKey: true })
    expect(h.onReorder).toHaveBeenCalledWith(["agent", "file", "thread", "run"])
    expect(screen.getByText("Refund for order 4821, 3 of 4")).toBeTruthy()
    fireEvent.keyDown(tab("Support triage"), { key: "ArrowLeft", shiftKey: true })
    expect(h.onReorder).toHaveBeenCalledTimes(1)
  })
})

describe("NewTab", () => {
  const apps = [
    { id: "inbox", name: "Inbox", icon: Email, onOpen: vi.fn() },
    { id: "runs", name: "Runs", icon: Flow, onOpen: vi.fn() },
  ]
  const recents = [{ id: "r1", name: "Refund for order 4821", app: "Inbox", context: "Support", icon: Email, onOpen: vi.fn() }]

  it("takes focus, and Enter opens the top match", () => {
    render(<NewTab apps={apps} recents={recents} />)
    const field = screen.getByRole("searchbox", { name: "Open in this tab" })
    expect(document.activeElement).toBe(field)
    fireEvent.change(field, { target: { value: "refund" } })
    fireEvent.keyDown(field, { key: "Enter" })
    expect(recents[0].onOpen).toHaveBeenCalledTimes(1)
    expect(apps[0].onOpen).not.toHaveBeenCalled()
  })

  it("hands words that open nothing to the product's search, and says so", () => {
    const onSearch = vi.fn()
    render(<NewTab apps={apps} recents={recents} onSearch={onSearch} autoFocus={false} />)
    const field = screen.getByRole("searchbox", { name: "Open in this tab" })
    expect(document.activeElement).not.toBe(field)
    fireEvent.change(field, { target: { value: "invoices" } })
    expect(screen.getByText("Nothing here called “invoices”")).toBeTruthy()
    fireEvent.keyDown(field, { key: "Enter" })
    expect(onSearch).toHaveBeenCalledWith("invoices")
  })
})

describe("DocumentTabs: one box per tab", () => {
  it("every tab has the same box, front or not, and the tabs touch", () => {
    setup()
    const all = screen.getAllByRole("tab")
    for (const t of all) expect(t.className).not.toMatch(/aria-selected:(?:h|mb|pb)-/)
    expect(new Set(all.map((t) => t.className)).size).toBe(1)
    expect(screen.getByRole("tablist").className).not.toMatch(/\bgap-/)
  })
  it("× is a square as tall as the tab, flush with its end", () => {
    setup()
    const close = closeOf(tab(/Refund/))
    expect(close.className).toMatch(/\baspect-square\b/)
    expect(close.className).toMatch(/-inset-y-px/)
    expect(close.className).toMatch(/-end-px/)
  })
})
