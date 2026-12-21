import { describe, it, expect, afterEach, vi } from "vitest"
import { render, renderHook, act, cleanup, fireEvent, screen } from "@testing-library/react"
import { Archive, Download, FolderMoveTo, Share, TrashCan, UserFollow } from "@/registry/icons"
import { BulkActions, type BulkAction } from "@/registry/blocks/bulk-actions"
import { useRowSelection } from "@/registry/hooks/use-row-selection"
import { isMac } from "@/registry/hooks/use-shortcut"
import { TooltipProvider } from "@/registry/ui/tooltip"
import { ListGroup, ListItem } from "@/registry/ui/list-item"

afterEach(cleanup)

const ids = ["a", "b", "c", "d", "e"]

describe("useRowSelection", () => {
  it("toggles a row, then a run with a shift-click", () => {
    const { result } = renderHook(() => useRowSelection(ids))
    act(() => result.current.toggle("b"))
    expect([...result.current.selected]).toEqual(["b"])
    act(() => result.current.toggle("d", { range: true }))
    expect([...result.current.selected].sort()).toEqual(["b", "c", "d"])
    expect(result.current.allChecked).toBe("indeterminate")
    act(() => result.current.toggle("c", { range: true }))
    expect([...result.current.selected]).toEqual(["b"])
  })

  it("counts every toggle made in one event", () => {
    const { result } = renderHook(() => useRowSelection(ids, { initial: ["a", "b", "c"] }))
    act(() => {
      result.current.toggle("a")
      result.current.toggle("b")
      result.current.toggle("e")
    })
    expect([...result.current.selected].sort()).toEqual(["c", "e"])
  })

  it("selects all, clears, and drops rows that leave the list", () => {
    const { result, rerender } = renderHook(({ list }) => useRowSelection(list), { initialProps: { list: ids } })
    act(() => result.current.selectAll())
    expect(result.current.count).toBe(5)
    expect(result.current.allChecked).toBe(true)
    rerender({ list: ["a", "b"] })
    expect(result.current.count).toBe(2)
    act(() => result.current.clear())
    expect(result.current.count).toBe(0)
    expect(result.current.allChecked).toBe(false)
  })

  it("X toggles the focused row and ⌘A selects every row, never while typing", () => {
    function List() {
      const s = useRowSelection(ids)
      return (
        <div {...s.listProps}>
          {ids.map((id) => <span key={id} tabIndex={0} {...s.rowProps(id)}>{id}</span>)}
          <input aria-label="Search" />
          <output>{[...s.selected].sort().join(",")}</output>
        </div>
      )
    }
    render(<List />)
    const out = screen.getByRole("status")
    fireEvent.keyDown(screen.getByText("c"), { key: "x" })
    expect(out.textContent).toBe("c")
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "a", metaKey: isMac, ctrlKey: !isMac })
    expect(out.textContent).toBe("c")
    fireEvent.keyDown(screen.getByText("a"), { key: "a", metaKey: isMac, ctrlKey: !isMac })
    expect(out.textContent).toBe("a,b,c,d,e")
  })
})

const files: BulkAction[] = [
  { id: "delete", label: "Delete", icon: TrashCan, tone: "danger", onSelect: () => {} },
  { id: "share", label: "Share", icon: Share, onSelect: () => {} },
  { id: "move", label: "Move", icon: FolderMoveTo, onSelect: () => {} },
  { id: "download", label: "Download", icon: Download, onSelect: () => {} },
  { id: "assign", label: "Assign", icon: UserFollow, onSelect: () => {} },
]

const bar = (props: Partial<React.ComponentProps<typeof BulkActions>> = {}) => (
  <TooltipProvider>
    <BulkActions count={3} total={12} actions={files} onSelectAll={() => {}} onClear={() => {}} label="Actions on selected files" {...props} />
  </TooltipProvider>
)

describe("BulkActions", () => {
  it("is a labelled toolbar, hidden while nothing is selected", () => {
    const { rerender } = render(bar({ count: 0 }))
    expect(screen.queryByRole("toolbar")).toBeNull()
    rerender(bar())
    expect(screen.getByRole("toolbar", { name: "Actions on selected files" })).toBeTruthy()
  })

  it("announces the count politely", () => {
    render(bar())
    const live = document.querySelector("[aria-live=polite]")
    expect(live?.textContent).toBe("3 selected")
  })

  it("shows four actions, the removal last, and the rest under ···", () => {
    render(bar({ actions: files.slice(0, 4) }))
    const buttons = screen.getAllByRole("button")
    const at = (name: string) => buttons.indexOf(screen.getByRole("button", { name }))
    expect(at("Delete")).toBe(at("Download") + 1)
    expect(at("Clear selection")).toBe(at("Delete") + 1)
    cleanup()
    render(bar())
    expect(screen.queryByRole("button", { name: "Delete" })).toBeNull()
    expect(screen.getByRole("button", { name: "More actions" })).toBeTruthy()
  })

  it("offers Select all only while some rows are left", () => {
    const { rerender } = render(bar())
    const selectAll = () => screen.getByText("Select all").closest("button")!
    expect(selectAll().closest("[inert]")).toBeNull()
    rerender(bar({ count: 12 }))
    expect(selectAll().closest("[inert]")).not.toBeNull()
  })

  it("clears on Escape, unless something else took the key first", () => {
    const onClear = vi.fn()
    render(bar({ onClear }))
    const taken = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })
    taken.preventDefault()
    window.dispatchEvent(taken)
    expect(onClear).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: "Escape" })
    expect(onClear).toHaveBeenCalledOnce()
  })

  it("runs an action", () => {
    const onSelect = vi.fn()
    render(bar({ actions: [{ id: "archive", label: "Archive", icon: Archive, onSelect }] }))
    fireEvent.click(screen.getByRole("button", { name: "Archive" }))
    expect(onSelect).toHaveBeenCalledOnce()
  })
})

describe("Selected rows next to each other", () => {
  it("mark themselves on the row's list item, so a run can square the corners where it meets", () => {
    const { container } = render(
      <ListGroup>
        <ListItem title="One" selected />
        <ListItem title="Two" selected />
        <ListItem title="Three" />
      </ListGroup>,
    )
    const items = [...container.querySelectorAll("li")]
    expect(items.map((li) => li.hasAttribute("data-selected"))).toEqual([true, true, false])
    const row = items[0].firstElementChild as HTMLElement
    expect(row.className).toContain("[li[data-selected]:has(+li[data-selected])>&]:rounded-b-none")
    expect(row.className).toContain("[li[data-selected]+li[data-selected]>&]:rounded-t-none")
  })
})
