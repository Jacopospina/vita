import { describe, it, expect, afterEach } from "vitest"
import { render, cleanup, screen } from "@testing-library/react"
import { Counter } from "@/registry/ui/counter"

afterEach(cleanup)

describe("Counter", () => {
  it("reads the number with what it counts", () => {
    render(<Counter value={3} label="left" />)
    expect(screen.getByText("3 left")).toBeTruthy()
  })

  it("caps what it shows but reads the real number", () => {
    const { container } = render(<Counter value={120} label="unread" />)
    expect(container.querySelector("[aria-hidden] .sr-only")?.textContent).toBe("99+")
    expect(screen.getByText("120 unread")).toBeTruthy()
  })

  it("folds away at zero, hidden from screen readers too", () => {
    const { container } = render(<Counter value={0} label="left" />)
    const root = container.firstElementChild!
    expect(root.getAttribute("aria-hidden")).toBe("true")
    expect(root.classList.contains("reveal-x-open")).toBe(false)
  })
})
