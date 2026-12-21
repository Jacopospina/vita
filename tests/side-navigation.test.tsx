import { describe, it, expect, afterEach, vi } from "vitest"
import { render, cleanup, fireEvent, screen, within } from "@testing-library/react"
import { Dashboard, Document } from "@/registry/icons"
import { SideNavigation, type SideNavigationSection } from "@/registry/blocks/side-navigation"
import { Counter } from "@/registry/ui/counter"
import { Shell, Header, LeftPanel } from "@/registry/ui/ui-shell"
import { TooltipProvider } from "@/registry/ui/tooltip"

afterEach(cleanup)

const sections: SideNavigationSection[] = [
  {
    items: [
      { id: "dashboard", label: "Dashboard", href: "#dashboard", icon: Dashboard },
      {
        id: "knowledge",
        label: "Knowledge",
        icon: Document,
        items: [
          { id: "sources", label: "Sources", href: "#sources" },
          { id: "collections", label: "Collections", href: "#collections" },
        ],
      },
      { id: "help", label: "Help", items: [{ id: "docs", label: "Docs", href: "#docs" }] },
    ],
  },
]

const backRow = () => screen.getByRole("button", { name: "Knowledge, back to main menu" })
const groupRow = () => screen.getByRole("link", { name: "Knowledge" })
const isShown = (el: HTMLElement) => el.closest("[inert]") === null

describe("SideNavigation", () => {
  it("opens on the level that holds the current page", () => {
    render(<SideNavigation sections={sections} current="collections" />)
    expect(isShown(backRow())).toBe(true)
    expect(isShown(screen.getByRole("link", { name: "Dashboard" }))).toBe(false)
    expect(screen.getByRole("link", { name: "Collections" }).getAttribute("aria-current")).toBe("page")
  })

  it("opens a group in place and moves focus there and back", () => {
    render(<SideNavigation sections={sections} current="dashboard" />)
    expect(isShown(backRow())).toBe(false)
    fireEvent.click(groupRow())
    expect(isShown(backRow())).toBe(true)
    expect(isShown(groupRow())).toBe(false)
    expect(document.activeElement).toBe(backRow())
    fireEvent.click(backRow())
    expect(isShown(groupRow())).toBe(true)
    expect(document.activeElement).toBe(groupRow())
  })

  it("never marks a group, even the one that holds the current page", () => {
    render(<SideNavigation sections={sections} current="sources" />)
    fireEvent.click(backRow())
    expect(groupRow().getAttribute("aria-current")).toBeNull()
    expect(groupRow().className).not.toContain("bg-active")
  })

  it("opens a group's first page with its level, and leaves modified clicks to the browser", () => {
    const onNavigate = vi.fn()
    render(<SideNavigation sections={sections} current="dashboard" onNavigate={onNavigate} />)
    expect(groupRow().getAttribute("href")).toBe("#sources")
    expect(fireEvent.click(groupRow(), { metaKey: true })).toBe(true)
    expect(onNavigate).not.toHaveBeenCalled()
    expect(isShown(backRow())).toBe(false)
    expect(fireEvent.click(groupRow())).toBe(false)
    expect(onNavigate).toHaveBeenCalledWith(expect.objectContaining({ id: "sources" }))
    expect(isShown(backRow())).toBe(true)
  })

  it("only opens the level when the group's first page is already open", () => {
    const onNavigate = vi.fn()
    render(<SideNavigation sections={sections} current="sources" onNavigate={onNavigate} />)
    fireEvent.click(backRow())
    expect(fireEvent.click(groupRow())).toBe(false)
    expect(onNavigate).not.toHaveBeenCalled()
    expect(isShown(backRow())).toBe(true)
  })

  it("closes the phone menu only when a group opens a page", () => {
    const app = (current: string) => (
      <TooltipProvider>
        <Shell>
          <Header productName="Theo" />
          <LeftPanel>
            <SideNavigation sections={sections} current={current} onNavigate={() => {}} />
          </LeftPanel>
        </Shell>
      </TooltipProvider>
    )
    const { rerender } = render(app("sources"))
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }))
    fireEvent.click(backRow())
    fireEvent.click(groupRow())
    expect(screen.getByRole("button", { name: "Close menu" })).toBeTruthy()
    rerender(app("collections"))
    fireEvent.click(backRow())
    fireEvent.click(groupRow())
    expect(screen.queryByRole("button", { name: "Close menu" })).toBeNull()
  })

  it("follows the current page", () => {
    const { rerender } = render(<SideNavigation sections={sections} current="dashboard" />)
    rerender(<SideNavigation sections={sections} current="sources" />)
    expect(isShown(backRow())).toBe(true)
  })

  it("shows a group of one page as a link under the group's name, marked while its page is open", () => {
    render(<SideNavigation sections={sections} current="docs" />)
    const help = screen.getByRole("link", { name: "Help" })
    expect(help.getAttribute("href")).toBe("#docs")
    expect(help.getAttribute("aria-current")).toBe("page")
    expect(screen.queryByRole("button", { name: "Help, back to main menu" })).toBeNull()
  })

  it("leaves out a group with no pages", () => {
    render(<SideNavigation sections={[{ items: [...sections[0].items, { id: "empty", label: "Empty", items: [] }] }]} />)
    expect(screen.queryByText("Empty")).toBeNull()
  })

  it("puts a group's count just before its chevron, for screen readers too", () => {
    const todo = [{ id: "connect", label: "Connect your tools", href: "#connect" }, { id: "invite", label: "Invite your team", href: "#invite" }]
    render(<SideNavigation sections={[{ items: [{ id: "setup", label: "Finish setting up", badge: <Counter value={todo.length} label="left" tone="error" size="sm" />, items: todo }] }]} />)
    // jsdom has no layout, so it adds no space between the label and the count the way a browser does.
    const row = screen.getByRole("link", { name: /^Finish setting up\W*2 left$/ })
    const [count, chevron] = Array.from(row.lastElementChild!.children)
    expect(within(count as HTMLElement).getByText("2 left")).toBeTruthy()
    expect(chevron.tagName.toLowerCase()).toBe("svg")
  })

  it("keeps the count when a checklist of one becomes a link", () => {
    render(<SideNavigation sections={[{ items: [{ id: "setup", label: "Finish setting up", badge: <Counter value={1} label="left" tone="error" size="sm" />, items: [{ id: "invite", label: "Invite your team", href: "#invite" }] }] }]} />)
    expect(screen.getByRole("link", { name: /^Finish setting up\W*1 left$/ }).getAttribute("href")).toBe("#invite")
  })

  it("routes plain clicks and leaves modified clicks to the browser", () => {
    const onNavigate = vi.fn()
    render(<SideNavigation sections={sections} onNavigate={onNavigate} />)
    const link = screen.getByRole("link", { name: "Dashboard" })
    expect(fireEvent.click(link)).toBe(false)
    expect(onNavigate).toHaveBeenCalledWith(expect.objectContaining({ id: "dashboard" }))
    expect(fireEvent.click(link, { metaKey: true })).toBe(true)
    expect(onNavigate).toHaveBeenCalledTimes(1)
  })

  it("keeps the account menu open on a theme change and puts Log out last", () => {
    const onThemeChange = vi.fn()
    const onLogOut = vi.fn()
    render(
      <SideNavigation
        sections={sections}
        account={{ name: "Indie Novak", email: "indie@theo.ai" }}
        onThemeChange={onThemeChange}
        onAccount={() => {}}
        onLogOut={onLogOut}
      />,
    )
    fireEvent.click(screen.getByRole("button", { name: "Indie Novak" }))
    const menu = screen.getByRole("dialog", { name: "Account" })
    fireEvent.click(within(menu).getByRole("radio", { name: "Dark" }))
    expect(onThemeChange).toHaveBeenCalledWith("dark")
    expect(screen.getByRole("dialog", { name: "Account" })).toBeTruthy()
    const buttons = within(menu).getAllByRole("button")
    expect(buttons.at(-1)?.textContent).toBe("Log out")
    fireEvent.click(buttons.at(-1)!)
    expect(onLogOut).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole("dialog", { name: "Account" })).toBeNull()
  })
})
