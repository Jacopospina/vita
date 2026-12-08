import { describe, it, expect, afterEach } from "vitest"
import { render, cleanup, screen } from "@testing-library/react"
import { Counter } from "@/registry/ui/counter"

afterEach(cleanup)

describe("Counter", () => {
  it("reads the number with what it counts, its drawn digits hidden", () => {
    const { container } = render(<Counter value={3} label="left" />)
    expect(screen.getByText("3 left")).toBeTruthy()
    const digits = [...container.querySelectorAll("[data-digit]")]
    expect(digits).toHaveLength(1)
    for (const d of digits) expect(d.closest("[aria-hidden]")).toBeTruthy()
  })

  it("caps what it shows but reads the real number", () => {
    const { container } = render(<Counter value={120} label="unread" />)
    expect(container.textContent).toContain("99+")
    expect(container.textContent!.match(/120/g)).toHaveLength(1)
    expect(screen.getByText("120 unread")).toBeTruthy()
  })

  it("folds away at zero, hidden from screen readers too, and opens again", () => {
    const { container, rerender } = render(<Counter value={3} label="left" />)
    const root = container.firstElementChild!
    rerender(<Counter value={0} label="left" />)
    expect(root.getAttribute("aria-hidden")).toBe("true")
    expect(root.classList.contains("reveal-x-open")).toBe(false)
    rerender(<Counter value={3} label="left" />)
    expect(root.hasAttribute("aria-hidden")).toBe(false)
    expect(root.classList.contains("reveal-x-open")).toBe(true)
    expect(screen.getByText("3 left")).toBeTruthy()
  })

  it("rolls past the cap and still reads the real number", () => {
    const { container, rerender } = render(<Counter value={99} label="left" />)
    expect(container.textContent).not.toContain("99+")
    rerender(<Counter value={100} label="left" />)
    expect(container.textContent).toContain("99+")
    expect(screen.getByText("100 left")).toBeTruthy()
  })
})
