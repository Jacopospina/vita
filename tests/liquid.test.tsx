import { describe, it, expect, afterEach, beforeEach, vi } from "vitest"
import { render, cleanup, screen, fireEvent, waitFor } from "@testing-library/react"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/registry/ui/menu"

// jsdom draws nothing and has no Web Animations: give boxes a size and record what animates.
const box = { x: 40, y: 40, left: 40, top: 40, right: 140, bottom: 70, width: 100, height: 30, toJSON: () => ({}) }
let played: Keyframe[][] = []

beforeEach(() => {
  played = []
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(box as DOMRect)
  HTMLElement.prototype.animate = function (keyframes: Keyframe[]) {
    played.push(keyframes)
    return { cancel() {}, finished: new Promise(() => {}) } as unknown as Animation
  }
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  delete (HTMLElement.prototype as Partial<HTMLElement>).animate
})

describe("Liquid: a button becomes the overlay it opens", () => {
  it("a popover opened by its button covers it, starts as it, and the button hides while it's open", async () => {
    render(
      <Popover>
        <PopoverTrigger>New ticket</PopoverTrigger>
        <PopoverContent aria-label="New ticket">Ticket title</PopoverContent>
      </Popover>,
    )
    const button = screen.getByRole("button", { name: "New ticket" })
    fireEvent.click(button)
    const popover = await screen.findByRole("dialog", { name: "New ticket" })
    await waitFor(() => expect(button.style.opacity).toBe("0"))
    expect(popover.dataset.liquid).toBe("cover")
    // The first frame is the button's own box inside the popover's; the last is the popover.
    const surface = played.find((frames) => frames.some((f) => f.clipPath))
    expect(surface?.[0].clipPath).toMatch(/^inset\(0px 0px 0px 0px round/)
    expect(popover.querySelector("[data-liquid-face]")?.textContent).toBe("New ticket")
  })

  it("the button comes back when the overlay has gone", async () => {
    render(
      <Menu>
        <MenuTrigger>More</MenuTrigger>
        <MenuContent>
          <MenuItem>Rename</MenuItem>
        </MenuContent>
      </Menu>,
    )
    const button = screen.getByRole("button", { name: "More" })
    fireEvent.pointerDown(button, { button: 0, pointerType: "mouse" })
    await screen.findByRole("menu")
    await waitFor(() => expect(button.style.opacity).toBe("0"))
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" })
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    expect(button.style.opacity).toBe("")
  })

  it("with liquid off, the overlay keeps its own motion and the button stays", async () => {
    render(
      <Popover>
        <PopoverTrigger>Filters</PopoverTrigger>
        <PopoverContent aria-label="Filters" liquid={false}>
          Status
        </PopoverContent>
      </Popover>,
    )
    const button = screen.getByRole("button", { name: "Filters" })
    fireEvent.click(button)
    const popover = await screen.findByRole("dialog", { name: "Filters" })
    expect(popover.dataset.liquid).toBeUndefined()
    expect(button.style.opacity).toBe("")
  })
})

describe("Liquid: a modal opened from a button's own click", () => {
  it("grows from the button just pressed, though no Trigger names it", async () => {
    const { useState } = await import("react")
    const { Modal, ModalContent } = await import("@/registry/ui/modal")
    function Upload() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>Upload</button>
          <Modal open={open} onOpenChange={setOpen}>
            <ModalContent aria-describedby={undefined}>
              <h2>Upload files</h2>
            </ModalContent>
          </Modal>
        </>
      )
    }
    render(<Upload />)
    const button = screen.getByRole("button", { name: "Upload" })
    fireEvent.click(button)
    await screen.findByRole("dialog")
    await waitFor(() => expect(button.style.opacity).toBe("0"))
    expect(screen.getByRole("dialog").querySelector("[data-liquid-face]")?.textContent).toBe("Upload")
  })
})
