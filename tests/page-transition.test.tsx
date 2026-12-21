import * as React from "react"
import { describe, it, expect, afterEach, vi } from "vitest"
import { render, cleanup, act } from "@testing-library/react"
import { usePageTransition, PAGE_WAIT_MS } from "@/registry/hooks/use-page-transition"
import { Skeleton } from "@/registry/ui/loading"
import { ScrambleText } from "@/registry/ui/scramble-text"

function Shell({ page, loading, waiting }: { page: string; loading: boolean; waiting?: React.ReactNode }) {
  const main = React.useRef<HTMLElement>(null)
  const [shown, leaving] = usePageTransition(page, { container: main })
  return (
    <main ref={main} data-leaving={leaving || undefined}>
      <div className="stagger">{shown === "b" && loading ? (waiting ?? <Skeleton />) : <p>{shown}</p>}</div>
    </main>
  )
}

const main = () => document.querySelector("main")!

describe("usePageTransition: nothing shows between two pages", () => {
  afterEach(() => { cleanup(); vi.useRealTimers() })

  it("the old page leaves first, then the new one takes its place", () => {
    vi.useFakeTimers()
    const { rerender } = render(<Shell page="a" loading={false} />)
    rerender(<Shell page="b" loading={false} />)
    expect(main().hasAttribute("data-leaving")).toBe(true)
    expect(main().textContent).toBe("a")
    act(() => { vi.advanceTimersByTime(200) })
    expect(main().hasAttribute("data-leaving")).toBe(false)
    expect(main().textContent).toBe("b")
    expect(main().hasAttribute("data-waiting")).toBe(false)
  })

  it("a new page still showing placeholders waits unseen until its content is in", async () => {
    vi.useFakeTimers()
    const { rerender } = render(<Shell page="a" loading={false} />)
    rerender(<Shell page="b" loading />)
    act(() => { vi.advanceTimersByTime(200) })
    expect(main().hasAttribute("data-waiting")).toBe(true)
    rerender(<Shell page="b" loading={false} />)
    // The observer reports on the microtask after the change.
    await act(async () => { await Promise.resolve() })
    expect(main().hasAttribute("data-waiting")).toBe(false)
  })

  it("rises anyway once the wait reaches its cap", () => {
    vi.useFakeTimers()
    const { rerender } = render(<Shell page="a" loading={false} />)
    rerender(<Shell page="b" loading />)
    act(() => { vi.advanceTimersByTime(200) })
    expect(main().hasAttribute("data-waiting")).toBe(true)
    act(() => { vi.advanceTimersByTime(PAGE_WAIT_MS) })
    expect(main().hasAttribute("data-waiting")).toBe(false)
  })

  it("waits for a Pending whose placeholder is no Skeleton, but never for other busy parts", () => {
    vi.useFakeTimers()
    const { rerender } = render(<Shell page="a" loading={false} />)
    rerender(<Shell page="b" loading waiting={<div data-pending="" aria-busy="true" />} />)
    act(() => { vi.advanceTimersByTime(200) })
    expect(main().hasAttribute("data-waiting")).toBe(true)
    rerender(<Shell page="a" loading={false} />)
    act(() => { vi.advanceTimersByTime(200) })
    rerender(<Shell page="b" loading waiting={<div role="progressbar" aria-busy="true" />} />)
    act(() => { vi.advanceTimersByTime(200) })
    expect(main().hasAttribute("data-waiting")).toBe(false)
  })

  it("the first page never waits: a page on load is simply there", () => {
    render(<Shell page="b" loading />)
    expect(main().hasAttribute("data-waiting")).toBe(false)
  })
})

describe("Skeleton", () => {
  afterEach(cleanup)
  it("stands in for words inside a line as a span", () => {
    const { container } = render(<p>Assigned to <Skeleton inline shape="text" className="w-24" /></p>)
    const s = container.querySelector("[data-skeleton]")!
    expect(s.tagName).toBe("SPAN")
    expect(s.getAttribute("aria-hidden")).toBe("true")
  })
  it("is a block by default", () => {
    const { container } = render(<Skeleton />)
    expect(container.querySelector("[data-skeleton]")!.tagName).toBe("DIV")
  })
})

describe("ScrambleText", () => {
  afterEach(cleanup)
  it("holds a page like a Skeleton while it scrambles, and lets go once its text is in", () => {
    const { container, rerender } = render(<ScrambleText text={undefined} length={8} />)
    expect(container.querySelector("[data-skeleton]")).not.toBeNull()
    rerender(<ScrambleText text="Ada Lovelace" />)
    expect(container.querySelector("[data-skeleton]")).toBeNull()
  })
})
