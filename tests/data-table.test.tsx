import { describe, it, expect, afterEach, vi } from "vitest"
import { render, cleanup, fireEvent, screen } from "@testing-library/react"
import { DataTable } from "@/registry/ui/data-table"
import { TooltipProvider } from "@/registry/ui/tooltip"

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

type Row = { id: string; name: string }
const rows: Row[] = ["a", "b", "c", "d", "e"].map((id) => ({ id, name: id.toUpperCase() }))
const columns = [{ key: "name", header: "Name" }]

const table = (selected: string[], expandable = false) =>
  render(
    <TooltipProvider>
      <DataTable label="Agents" columns={columns} rows={rows} selectable selected={selected} onSelectedChange={() => {}} renderExpanded={expandable ? (r: Row) => r.name : undefined} />
    </TooltipProvider>,
  )

/** Which ends of a row or card are rounded: "top", "bottom", both or neither. */
const ends = (el: Element) => [/rounded-(tl|t)-/.test(el.className) && "top", /rounded-(bl|b)-/.test(el.className) && "bottom"].filter(Boolean).join(" ")
const tableRows = () => Array.from(document.querySelectorAll("tbody tr[aria-selected]")).map(ends)
const cards = () => Array.from(document.querySelectorAll("li[class*='divider-b']")).map(ends)
const phone = () =>
  vi.spyOn(window, "matchMedia").mockImplementation(
    (q: string) => ({ matches: q.includes("max-width: 40rem"), media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false }) as unknown as MediaQueryList,
  )

describe("DataTable, neighbouring selected rows join into one band", () => {
  it("rounds a pair only at its top and bottom; a lone selected row keeps every corner", () => {
    table(["a", "b", "d"])
    expect(tableRows()).toEqual(["top", "bottom", "top bottom", "top bottom", "top bottom"])
  })

  it("squares every corner of the rows inside a longer run", () => {
    table(["a", "b", "c"])
    expect(tableRows()).toEqual(["top", "", "bottom", "top bottom", "top bottom"])
  })

  it("ends the run at an open row, whose expansion sits between the two", () => {
    table(["a", "b"], true)
    fireEvent.click(screen.getAllByRole("button", { name: "Expand row" })[0])
    expect(tableRows()).toEqual(["top bottom", "top bottom", "top bottom", "top bottom", "top bottom"])
  })

  it("joins cards on a phone, where the expansion unfolds inside the card", () => {
    phone()
    table(["a", "b"], true)
    expect(cards()).toEqual(["top", "bottom", "top bottom", "top bottom", "top bottom"])
    fireEvent.click(screen.getAllByRole("button", { name: "Expand row" })[0])
    expect(cards()).toEqual(["top", "bottom", "top bottom", "top bottom", "top bottom"])
  })
})
