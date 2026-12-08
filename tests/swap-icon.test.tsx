import { describe, it, expect, afterEach } from "vitest"
import { render, cleanup, waitFor } from "@testing-library/react"
import { Checkmark, Copy, Moon, Sun, type IconType } from "@/registry/icons"
import { Icon, SwapIcon } from "@/registry/ui/icon"

afterEach(cleanup)

/** A glyph's drawing, to tell which glyph sits where. */
const drawing = (as: IconType) => render(<Icon as={as} />).container.querySelector("svg")!.innerHTML
const glyphIn = (el: Element | null) => el?.querySelector("svg")?.innerHTML

describe("SwapIcon", () => {
  it("turns the sky between the sun and the moon: the moon rises in as the sun sets, inside one clipped circle", async () => {
    const sun = drawing(Sun), moon = drawing(Moon)
    const { container, rerender } = render(<SwapIcon as={Sun} />)
    expect(container.querySelector(".vita-orbit")).toBeNull()
    rerender(<SwapIcon as={Moon} />)
    const sky = container.querySelector(".vita-orbit")
    expect(sky).not.toBeNull()
    expect(sky!.getAttribute("aria-hidden")).toBe("true")
    expect(glyphIn(sky!.querySelector(".vita-orbit-in"))).toBe(moon)
    expect(glyphIn(sky!.querySelector(".vita-orbit-out"))).toBe(sun)
    // The sun has set once its flight ends: the moon alone stays, at rest.
    await waitFor(() => expect(container.querySelector(".vita-orbit")).toBeNull())
    expect(container.querySelectorAll("svg")).toHaveLength(1)
    expect(glyphIn(container)).toBe(moon)
  })

  it("keeps the old theme's ink for the setting glyph, noted before a swap repaints the page", () => {
    const inked = (color: string, as: IconType) => <span style={{ color }}><SwapIcon as={as} /></span>
    const { container, rerender } = render(inked("rgb(20, 20, 20)", Sun))
    rerender(inked("rgb(20, 20, 20)", Moon))
    rerender(inked("rgb(240, 240, 240)", Moon))
    const sky = container.querySelector<HTMLElement>(".vita-orbit")!
    expect(sky.style.getPropertyValue("--vita-orbit-ink")).toBe("rgb(20, 20, 20)")
  })

  it("never orbits any other pair: copy to check still morphs", () => {
    const { container, rerender } = render(<SwapIcon as={Copy} />)
    rerender(<SwapIcon as={Checkmark} />)
    expect(container.querySelector(".vita-orbit")).toBeNull()
    rerender(<SwapIcon as={Sun} />)
    expect(container.querySelector(".vita-orbit")).toBeNull()
  })

  it("names each turning sky apart, so a theme swap can lift every switch at once", () => {
    const Two = ({ dark }: { dark: boolean }) => (
      <>
        <SwapIcon as={dark ? Moon : Sun} />
        <SwapIcon as={dark ? Sun : Moon} />
      </>
    )
    const { container, rerender } = render(<Two dark={false} />)
    rerender(<Two dark />)
    const names = [...container.querySelectorAll<HTMLElement>(".vita-orbit")].map((el) => el.style.getPropertyValue("--vita-orbit-name"))
    expect(names).toHaveLength(2)
    expect(names.every((n) => /^[a-zA-Z][a-zA-Z0-9-]*$/.test(n))).toBe(true)
    expect(new Set(names).size).toBe(2)
  })
})
