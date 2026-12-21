import { describe, it, expect, afterEach, vi } from "vitest"
import { render, cleanup, fireEvent, screen, act, within } from "@testing-library/react"
import { EmailMessage, EmailThread } from "@/registry/blocks/email-message"
import { Toaster } from "@/registry/ui/notification"
import { TooltipProvider } from "@/registry/ui/tooltip"

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const sam = { name: "Sam Reyes", email: "sam.reyes@theo.ai" }
const isShown = (el: HTMLElement) => el.closest("[inert]") === null
const wrap = (ui: React.ReactNode) => render(<TooltipProvider>{ui}</TooltipProvider>)

function message(n: number) {
  return (
    <EmailMessage key={n} from={sam} to={["indie@theo.ai"]} time={`Day ${n}`} snippet={`Message ${n} starts here`}>
      <p>Body {n}</p>
    </EmailMessage>
  )
}

describe("EmailMessage", () => {
  it("keeps the old API: subject, recipients and the actions slot", () => {
    wrap(
      <EmailMessage subject="Quote" from={sam} to={["ops@theo.ai"]} cc={["lena@theo.ai"]} time="Now" draftedBy="Support triage" actions={<button type="button">Custom</button>}>
        Hi
      </EmailMessage>,
    )
    expect(screen.getByRole("article", { name: "Quote" })).toBeTruthy()
    expect(screen.getByText("Drafted by Support triage")).toBeTruthy()
    expect(screen.getByRole("button", { name: "Custom" })).toBeTruthy()
    expect(screen.getByText("lena@theo.ai")).toBeTruthy()
  })

  it("opens the header details behind a chevron, with only the fields that have a value", () => {
    wrap(
      <EmailMessage subject="Access list" from={sam} to={["indie@theo.ai"]} cc={["lena@theo.ai"]} replyTo="it@theo.ai" time="09:42" date="Thu 3 Oct 2026, 09:42" expandableDetails>
        Hi
      </EmailMessage>,
    )
    expect(screen.getByText("to indie@theo.ai, lena@theo.ai")).toBeTruthy()
    const toggle = screen.getByRole("button", { name: "Show message details" })
    expect(toggle.getAttribute("aria-expanded")).toBe("false")
    const grid = document.getElementById(toggle.getAttribute("aria-controls")!)!
    expect(isShown(grid)).toBe(false)
    fireEvent.click(toggle)
    const open = screen.getByRole("button", { name: "Hide message details" })
    expect(open.getAttribute("aria-expanded")).toBe("true")
    expect(isShown(grid)).toBe(true)
    const labels = Array.from(grid.querySelectorAll("dt")).map((d) => d.textContent)
    expect(labels).toEqual(["From", "Reply to", "To", "Cc", "Subject", "Date"])
    expect(within(grid).getByText("Thu 3 Oct 2026, 09:42")).toBeTruthy()
  })

  it("lists attachments as rows with their kind, size and actions", () => {
    const onDownload = vi.fn()
    const onOpen = vi.fn()
    wrap(
      <EmailMessage from={sam} to={["indie@theo.ai"]} time="Now" attachments={[{ name: "rates.pdf", size: "84 KB", onOpen, onDownload }]}>
        Hi
      </EmailMessage>,
    )
    const files = screen.getByRole("list", { name: "Attachments" })
    expect(within(files).getByText("PDF · 84 KB")).toBeTruthy()
    fireEvent.click(within(files).getByRole("button", { name: "Download rates.pdf" }))
    fireEvent.click(within(files).getByRole("button", { name: "Open rates.pdf" }))
    expect(onDownload).toHaveBeenCalledOnce()
    expect(onOpen).toHaveBeenCalledOnce()
  })

  it("discards a draft by folding it away, and Undo in the toast brings it back", () => {
    vi.useFakeTimers()
    const onDiscard = vi.fn()
    const onRestore = vi.fn()
    wrap(
      <>
        <Toaster />
        <EmailMessage subject="Re: Access" from={sam} to={["indie@theo.ai"]} time="Now" draftedBy="Request assistant" onSend={() => undefined} onEdit={() => undefined} onDiscard={onDiscard} onRestore={onRestore}>
          Hi
        </EmailMessage>
      </>,
    )
    const draft = screen.getByRole("article", { name: "Re: Access" })
    expect(screen.getByRole("button", { name: "Send" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Edit" })).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Discard" }))
    expect(isShown(draft)).toBe(false)
    act(() => { vi.advanceTimersByTime(200) })
    expect(onDiscard).toHaveBeenCalledOnce()
    fireEvent.click(screen.getByRole("button", { name: "Undo" }))
    expect(onRestore).toHaveBeenCalledOnce()
    expect(isShown(draft)).toBe(true)
    act(() => { vi.advanceTimersByTime(300) })
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull()
  })

  it("cancels the discard when Undo comes before the fold ends", () => {
    vi.useFakeTimers()
    const onDiscard = vi.fn()
    wrap(
      <>
        <Toaster />
        <EmailMessage from={sam} to={["indie@theo.ai"]} time="Now" draftedBy="Request assistant" onDiscard={onDiscard}>Hi</EmailMessage>
      </>,
    )
    fireEvent.click(screen.getByRole("button", { name: "Discard" }))
    fireEvent.click(screen.getByRole("button", { name: "Undo" }))
    act(() => { vi.advanceTimersByTime(300) })
    expect(onDiscard).not.toHaveBeenCalled()
  })
})

describe("EmailThread", () => {
  it("keeps three messages open: folding one would save nothing", () => {
    wrap(<EmailThread>{[1, 2, 3].map(message)}</EmailThread>)
    expect(screen.queryByRole("button", { name: /earlier messages/ })).toBeNull()
    expect(screen.getAllByRole("article")).toHaveLength(3)
  })

  it("folds the messages between the first and the latest, and unfolds them in place", () => {
    wrap(<EmailThread reply={<p>Draft</p>}>{[1, 2, 3, 4, 5].map(message)}</EmailThread>)
    const row = screen.getByRole("button", { name: /^3 earlier messages/ })
    expect(row.getAttribute("aria-expanded")).toBe("false")
    expect(row.textContent).toContain("Message 2 starts here")
    expect(row.textContent).toContain("Day 2 to Day 4")
    expect(isShown(screen.getByText("Body 1"))).toBe(true)
    expect(isShown(screen.getByText("Body 3"))).toBe(false)
    expect(isShown(screen.getByText("Body 5"))).toBe(true)
    expect(screen.getByText("Draft")).toBeTruthy()
    fireEvent.click(row)
    expect(row.getAttribute("aria-expanded")).toBe("true")
    expect(row.textContent).toContain("Hide 3 earlier messages")
    expect(isShown(screen.getByText("Body 3"))).toBe(true)
    expect(document.getElementById(row.getAttribute("aria-controls")!)!.querySelector(".stagger")).toBeTruthy()
  })
})
