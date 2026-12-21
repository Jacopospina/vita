import { describe, it, expect, afterEach, vi } from "vitest"
import { render, cleanup, fireEvent, screen, act } from "@testing-library/react"
import { Activity, Link } from "@/registry/icons"
import { DragSource, DropZone, RESOURCE_TYPE, useDropActions, type DragResource, type DropAction } from "@/registry/blocks/drag-and-drop"
import { FileUploader } from "@/registry/ui/file-uploader"
import { Toaster } from "@/registry/ui/notification"

afterEach(cleanup)

/** jsdom has no DataTransfer: a stand-in that keeps the types and data a real one would. */
function transfer(seed: Record<string, string> = {}, files: File[] = []) {
  const data = new Map(Object.entries(seed))
  return {
    get types() {
      return [...data.keys()]
    },
    setData: (type: string, value: string) => void data.set(type, value),
    getData: (type: string) => data.get(type) ?? "",
    setDragImage: () => {},
    effectAllowed: "all",
    dropEffect: "none",
    files,
  }
}

const run: DragResource = { kind: "run", id: "4821", label: "Run 4821", href: "https://theo.example/runs/4821" }

const action = (over: Partial<DropAction> = {}): DropAction => ({
  id: "reply-link",
  accepts: ["run"],
  label: "Link it in your reply",
  destination: "Reply",
  done: "Linked in your reply",
  icon: Link,
  onDrop: () => {},
  ...over,
})

const zone = (name: string) => screen.getByText(name).closest<HTMLElement>("[data-vita-drop-zone]")!

describe("drag and drop", () => {
  it("lights only the zones that take the kind, and carries a typed resource", () => {
    render(
      <>
        <DragSource resource={run} icon={Activity}><span>Run 4821 row</span></DragSource>
        <DropZone action={action()}><span>Reply draft</span></DropZone>
        <DropZone action={action({ id: "folder", accepts: ["file"], label: "Move to the folder", destination: "Folder" })}><span>Folder</span></DropZone>
      </>,
    )
    expect(zone("Reply draft").dataset.dropState).toBe("idle")
    const dt = transfer()
    const source = screen.getByText("Run 4821 row").parentElement!
    fireEvent.dragStart(source, { dataTransfer: dt })
    expect(JSON.parse(dt.getData(RESOURCE_TYPE))).toEqual(run)
    expect(dt.types).toContain("application/vnd.vita.kind.run")
    expect(dt.getData("text/uri-list")).toBe(run.href)
    expect(source.hasAttribute("data-lifted")).toBe(true)
    expect(zone("Reply draft").dataset.dropState).toBe("ready")
    expect(zone("Folder").dataset.dropState).toBe("idle")
    fireEvent.dragEnd(source, { dataTransfer: dt })
    expect(zone("Reply draft").dataset.dropState).toBe("idle")
  })

  it("runs the drop and offers Undo in the toast", async () => {
    const undo = vi.fn()
    const onDrop = vi.fn(() => undo)
    render(
      <>
        <Toaster />
        <DropZone action={action({ onDrop })}><span>Reply draft</span></DropZone>
      </>,
    )
    const dt = transfer({ [RESOURCE_TYPE]: JSON.stringify(run), "application/vnd.vita.kind.run": "" })
    fireEvent.dragEnter(zone("Reply draft"), { dataTransfer: dt })
    expect(zone("Reply draft").dataset.dropState).toBe("over")
    fireEvent.drop(zone("Reply draft"), { dataTransfer: dt })
    expect(onDrop).toHaveBeenCalledWith(run)
    expect(await screen.findByText("Linked in your reply")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Undo" }))
    expect(undo).toHaveBeenCalled()
    await act(() => new Promise((r) => setTimeout(r, 10)))
  })

  it("passes over a zone that doesn't take the kind, and keeps resources out of text fields", () => {
    const onDrop = vi.fn()
    render(
      <>
        <DropZone action={action({ accepts: ["file"], onDrop })}><span>Folder</span></DropZone>
        <input aria-label="Subject" />
      </>,
    )
    const dt = transfer({ [RESOURCE_TYPE]: JSON.stringify(run), "application/vnd.vita.kind.run": "" })
    fireEvent.dragEnter(zone("Folder"), { dataTransfer: dt })
    expect(zone("Folder").dataset.dropState).not.toBe("over")
    fireEvent.drop(zone("Folder"), { dataTransfer: dt })
    expect(onDrop).not.toHaveBeenCalled()
    const field = screen.getByRole("textbox", { name: "Subject" })
    const allowed = fireEvent.dragOver(field, { dataTransfer: dt })
    expect(allowed).toBe(false) // default prevented: the browser won't type the resource in
    expect(dt.dropEffect).toBe("none")
  })

  it("lists each place once in the Send to menu, by kind", () => {
    function Places() {
      return <p>{useDropActions("run").map((a) => a.destination).join(", ")}</p>
    }
    render(
      <>
        <DropZone action={action()}><span>Reply draft</span></DropZone>
        <DropZone action={action()} />
        <DropZone action={action({ id: "queue", destination: "Support queue" })} />
        <DropZone action={action({ id: "folder", accepts: ["file"], destination: "Folder" })} />
        <Places />
      </>,
    )
    expect(screen.getByText("Reply, Support queue")).toBeTruthy()
  })
})

describe("FileUploader drop zone", () => {
  it("takes files, and lets a carried resource pass", () => {
    const onFilesAdded = vi.fn()
    render(<FileUploader label="Documents" files={[]} onFilesAdded={onFilesAdded} onRemove={() => {}} />)
    const target = screen.getByText("Browse files").closest("button")!
    const resource = transfer({ [RESOURCE_TYPE]: JSON.stringify(run) })
    fireEvent.dragEnter(target, { dataTransfer: resource })
    expect(target.className).not.toContain("border-primary")
    const file = new File(["%PDF"], "refunds.pdf")
    const files = transfer({ Files: "" }, [file])
    fireEvent.dragEnter(target, { dataTransfer: files })
    expect(target.className).toContain("border-primary")
    fireEvent.drop(target, { dataTransfer: files })
    expect(onFilesAdded).toHaveBeenCalledWith([file])
    expect(target.className).not.toContain("border-primary")
  })
})
