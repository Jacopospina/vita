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

describe("Liquid: a menu over its own button", () => {
  it("opens on a quick click and stays open: the release that ends the press picks nothing, a later click does", async () => {
    const picked = vi.fn()
    render(
      <Popover>
        <PopoverTrigger>Display</PopoverTrigger>
        <PopoverContent aria-label="Display">
          <Menu>
            <MenuTrigger>Order by</MenuTrigger>
            <MenuContent>
              <MenuItem onSelect={() => picked("updated")}>Last updated</MenuItem>
              <MenuItem onSelect={() => picked("created")}>Created</MenuItem>
            </MenuContent>
          </Menu>
        </PopoverContent>
      </Popover>,
    )
    fireEvent.click(screen.getByRole("button", { name: "Display" }))
    const order = await screen.findByRole("button", { name: "Order by" })
    // A real click: the menu opens on the press and covers the button, so the release lands on its first item.
    fireEvent.pointerDown(order, { button: 0, pointerType: "mouse" })
    const first = await screen.findByRole("menuitem", { name: "Last updated" })
    fireEvent.pointerUp(first, { button: 0, pointerType: "mouse" })
    fireEvent.click(first)
    expect(picked).not.toHaveBeenCalled()
    expect(screen.queryByRole("menu")).not.toBeNull()
    // The next click is the person's choice.
    const created = screen.getByRole("menuitem", { name: "Created" })
    fireEvent.pointerDown(created, { button: 0, pointerType: "mouse" })
    fireEvent.pointerUp(created, { button: 0, pointerType: "mouse" })
    fireEvent.click(created)
    expect(picked).toHaveBeenCalledWith("created")
  })

  it("lets the morph read as one surface: the button's label fades first, the overlay's content shows after", async () => {
    render(
      <Popover>
        <PopoverTrigger>Share</PopoverTrigger>
        <PopoverContent aria-label="Share">
          <p>Who can see it</p>
        </PopoverContent>
      </Popover>,
    )
    fireEvent.click(screen.getByRole("button", { name: "Share" }))
    await screen.findByRole("dialog", { name: "Share" })
    await waitFor(() => expect(played.some((frames) => frames.some((f) => f.clipPath))).toBe(true))
    const fades = played.filter((frames) => frames.every((f) => "opacity" in f))
    const goneAt = (frames: Keyframe[]) => frames.find((f) => f.opacity === 0)?.offset ?? 1
    const shownFrom = (frames: Keyframe[]) => frames.filter((f) => f.opacity === 0).at(-1)?.offset ?? 0
    const outs = fades.filter((frames) => frames[0].opacity === 1)
    const ins = fades.filter((frames) => frames[0].opacity === 0)
    expect(outs.length).toBeGreaterThanOrEqual(2)
    expect(ins.length).toBeGreaterThanOrEqual(1)
    // Everything of the button is on its way out before any of the overlay's own content starts to show.
    expect(Math.min(...ins.map(shownFrom))).toBeGreaterThanOrEqual(Math.min(...outs.map(goneAt)))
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
