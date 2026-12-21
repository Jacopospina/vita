import * as React from "react"
import { ArrowUp, ChevronDown, Close, Csv, Document, DocumentPdf, Download, Edit, Image, Launch, TrashCan, Xls, Zip, type IconType } from "@/registry/icons"
import { cn } from "@/registry/lib/utils"
import { Avatar } from "@/registry/ui/avatar"
import { Icon } from "@/registry/ui/icon"
import { Thinking } from "@/registry/ui/thinking"
import { Button, IconButton } from "@/registry/ui/button"
import { ListGroup, ListItem } from "@/registry/ui/list-item"
import { toast } from "@/registry/ui/notification"
import { useExit } from "@/registry/hooks/use-exit"
import { useControllable } from "@/registry/hooks/use-controllable"

/**
 * EmailMessage: one email, read or reviewed in place. Subject and time, the sender (avatar, name, address), the
 * recipients, then the message and its attachments. When an agent wrote it, a provenance header says so ("Drafted
 * by …", in the deep water, text-ai) and carries the actions that decide its fate (Discard, Edit, Send).
 *
 *   <EmailMessage subject="Your quote" from={{ name: "Indie Novak", email: "indie@theo.ai" }} to={["ops@client.com"]}
 *     time="Now" draftedBy="Support triage" onSend={send} onEdit={edit} onDiscard={discard} onRestore={restore}>…</EmailMessage>
 *
 * Recipients can be edited (`editableRecipients`): Cc and Bcc appear only when added, each with its own way out.
 * A received message can fold its recipients into one line with the full header behind a chevron (`expandableDetails`).
 * EmailThread stacks messages, oldest first, and folds the ones between the first and the latest into one row.
 * Not for: a chat turn → ChatBubble; composing from scratch → a Form with a TextArea or Composer.
 */
export interface EmailParty {
  name: string
  email: string
  avatar?: string
}

export interface EmailAttachment {
  name: string
  /** Shown after the file kind: "84 KB". */
  size: string
  /** Opens the file (a preview, a new tab). */
  onOpen?: () => void
  /** Downloads the file. */
  onDownload?: () => void
}

export interface EmailMessageProps {
  /** Leave it out inside a thread: the thread's title already says it. */
  subject?: React.ReactNode
  from: EmailParty
  to: string[]
  cc?: string[]
  bcc?: string[]
  /** Where replies go, when it isn't the sender. Shown in the details. */
  replyTo?: string
  /** When it was sent or drafted ("Now", "09:41", "Yesterday"). */
  time: React.ReactNode
  /** The full date for the details ("Thu 18 Dec 2026, 09:42"). Defaults to `time`. */
  date?: React.ReactNode
  /** The first words of the message, for EmailThread's folded row. */
  snippet?: string
  /** The agent that drafted it: shows the provenance header. */
  draftedBy?: string
  /** Actions in the header, before the built-in ones. Shown with or without the provenance line. */
  actions?: React.ReactNode
  /** Send, the primary. Return a promise: the button says "Sending", then "Sent". */
  onSend?: () => unknown | Promise<unknown>
  /** Edit, steps down. */
  onEdit?: () => void
  /** Discard, the quiet destructive action: the message folds away and a toast offers Undo. */
  onDiscard?: () => void
  /** Undo in the discard toast: the message unfolds. Bring the draft back here. */
  onRestore?: () => void
  /** Fold the recipients into one "to …" line, with every header field behind a chevron. Not with editableRecipients. */
  expandableDetails?: boolean
  defaultDetailsOpen?: boolean
  attachments?: EmailAttachment[]
  /** Let people add and remove Cc and Bcc (and edit them). Pair with onCcChange / onBccChange. */
  editableRecipients?: boolean
  onCcChange?: (cc: string[]) => void
  onBccChange?: (bcc: string[]) => void
  children: React.ReactNode
  className?: string
}

const list = (v: string) => v.split(/[,;\s]+/).map((x) => x.trim()).filter(Boolean)

/** One recipients line ("Cc: …"). Editable lines are a field; removing one folds it away before it goes. */
function RecipientLine({ label, value, editable, onChange, onRemove, focusSignal = 0 }: {
  label: string
  value: string[]
  editable?: boolean
  onChange?: (v: string[]) => void
  onRemove?: () => void
  /** Changes when the line is added: the field takes focus. */
  focusSignal?: number
}) {
  const [draft, setDraft] = React.useState(value.join(", "))
  const input = React.useRef<HTMLInputElement>(null)
  React.useEffect(() => {
    if (focusSignal) input.current?.focus({ preventScroll: true })
  }, [focusSignal])
  return (
    <div className="group/line flex min-h-5 items-center gap-1 text-body">
      <span className="shrink-0 text-foreground">{label}:</span>
      {editable ? (
        <input
          ref={input}
          aria-label={`${label} recipients`}
          value={draft}
          placeholder="name@company.com"
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => onChange?.(list(draft))}
          className="min-w-0 flex-1 rounded-sm bg-transparent text-muted-foreground outline-none placeholder:text-placeholder focus-visible:text-foreground focus-ring"
        />
      ) : (
        <span className="min-w-0 truncate text-muted-foreground">{value.join(", ")}</span>
      )}
      {onRemove && <IconButton icon={Close} label={`Remove ${label}`} size="sm" onClick={onRemove} className="size-6 opacity-0 group-hover/line:opacity-100 group-focus-within/line:opacity-100 pointer-coarse:opacity-100" />}
    </div>
  )
}

/** The file kind, from the name's extension: its glyph and the word before the size. */
function fileKind(name: string): { icon: IconType; word: string } {
  const ext = name.includes(".") ? name.split(".").pop()!.toLowerCase() : ""
  if (ext === "pdf") return { icon: DocumentPdf, word: "PDF" }
  if (["png", "jpg", "jpeg", "gif", "webp", "svg", "heic"].includes(ext)) return { icon: Image, word: "Image" }
  if (ext === "csv") return { icon: Csv, word: "CSV" }
  if (["xls", "xlsx", "numbers", "ods"].includes(ext)) return { icon: Xls, word: "Spreadsheet" }
  if (["zip", "rar", "7z", "gz", "tar"].includes(ext)) return { icon: Zip, word: "Archive" }
  return { icon: Document, word: ext ? ext.toUpperCase() : "File" }
}

/** The attachments, one row each: kind glyph, name, kind and size, then Open and Download. */
function Attachments({ files }: { files: EmailAttachment[] }) {
  return (
    <ListGroup aria-label="Attachments">
      {files.map((f) => {
        const kind = fileKind(f.name)
        return (
          <ListItem
            key={f.name}
            icon={kind.icon}
            title={f.name}
            subtitle={`${kind.word} · ${f.size}`}
            trailing={(f.onOpen || f.onDownload) && (
              <span className="flex items-center gap-0.5">
                {f.onOpen && <IconButton icon={Launch} label={`Open ${f.name}`} size="sm" onClick={f.onOpen} />}
                {f.onDownload && <IconButton icon={Download} label={`Download ${f.name}`} size="sm" onClick={f.onDownload} />}
              </span>
            )}
          />
        )
      })}
    </ListGroup>
  )
}

/** Every header field, in the order mail clients use. Cc, Bcc and Reply to only when they have a value. */
function DetailsGrid({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="flex flex-col gap-1 rounded-inner-3 bg-layer-2 px-3 py-2 text-footnote">
      {rows.map(([label, value]) => (
        <div key={label} className="flex gap-3">
          <dt className="w-16 shrink-0 text-muted-foreground">{label}</dt>
          <dd className="min-w-0 flex-1 break-words text-foreground">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

const party = (p: EmailParty) => `${p.name} <${p.email}>`

export function EmailMessage({
  subject, from, to, cc, bcc, replyTo, time, date, draftedBy, actions, onSend, onEdit, onDiscard, onRestore,
  expandableDetails, defaultDetailsOpen, attachments, editableRecipients, onCcChange, onBccChange, children, className,
}: EmailMessageProps) {
  // Cc and Bcc lines show only when they have recipients or were just added: adding unfolds the line and focuses
  // its field; removing folds it away (it stays mounted, so the fold animates instead of snapping).
  const [showCc, setShowCc] = React.useState(!!cc?.length)
  const [showBcc, setShowBcc] = React.useState(!!bcc?.length)
  const [focusCc, setFocusCc] = React.useState(0)
  const [focusBcc, setFocusBcc] = React.useState(0)
  const [detailsOpen, setDetailsOpen] = React.useState(!!defaultDetailsOpen)
  const [discarded, setDiscarded] = React.useState(false)
  const [, exit] = useExit()
  const article = React.useRef<HTMLElement>(null)
  const detailsId = React.useId()
  const add = (which: "cc" | "bcc") => {
    if (which === "cc") { setShowCc(true); setFocusCc((n) => n + 1) }
    else { setShowBcc(true); setFocusBcc((n) => n + 1) }
  }
  const remove = (which: "cc" | "bcc") => {
    if (which === "cc") { setShowCc(false); onCcChange?.([]) }
    else { setShowBcc(false); onBccChange?.([]) }
  }
  // Discarding is reversible, so it asks nothing: the message folds away first, then the product hears it.
  // The ref answers for the latest press, so an Undo during the fold cancels the discard instead of racing it.
  const isDiscarded = React.useRef(false)
  const discard = () => {
    isDiscarded.current = true
    setDiscarded(true)
    exit(() => { if (isDiscarded.current) onDiscard?.() })
    const id = toast({
      icon: TrashCan,
      title: "Draft discarded",
      subtitle: typeof subject === "string" ? subject : draftedBy ? `Drafted by ${draftedBy}` : undefined,
      action: {
        label: "Undo",
        onClick: () => {
          if (!isDiscarded.current) return
          isDiscarded.current = false
          toast.dismiss(id)
          setDiscarded(false)
          onRestore?.()
          article.current?.focus({ preventScroll: true })
        },
      },
      duration: 8000,
    })
  }
  const collapsible = !!expandableDetails && !editableRecipients
  const label = typeof subject === "string" ? subject : `Message from ${from.name}`
  const builtIn = !!(onSend || onEdit || onDiscard)
  const detailRows: [string, React.ReactNode][] = [
    ["From", party(from)],
    ...(replyTo ? [["Reply to", replyTo] as [string, React.ReactNode]] : []),
    ["To", to.join(", ")],
    ...(cc?.length ? [["Cc", cc.join(", ")] as [string, React.ReactNode]] : []),
    ...(bcc?.length ? [["Bcc", bcc.join(", ")] as [string, React.ReactNode]] : []),
    ...(subject ? [["Subject", subject] as [string, React.ReactNode]] : []),
    ["Date", date ?? time],
  ]

  const message = (
    <article
      ref={article}
      tabIndex={onDiscard ? -1 : undefined}
      className={cn("flex flex-col gap-3 scope-lg/3 border border-border-subtle bg-raised p-3 focus-ring", className)}
      aria-label={label}
    >
      {(draftedBy || actions || builtIn) && (
        <>
          <header className="flex min-h-7 flex-wrap items-center gap-2">
            {draftedBy && (
              <span className="flex min-w-0 flex-1 items-center gap-1.5">
                <Thinking mode="idle" size="md" label="AI" />
                <span className="truncate text-footnote font-medium text-ai">Drafted by {draftedBy}</span>
              </span>
            )}
            <div className={cn("flex shrink-0 items-center gap-1", !draftedBy && "ml-auto")}>
              {actions}
              {/* Discard sits apart from Send: the destructive action never touches the primary. */}
              {onDiscard && <Button variant="danger-ghost" size="sm" icon={TrashCan} onClick={discard} className="mr-2">Discard</Button>}
              {onEdit && <Button variant="ghost" size="sm" icon={Edit} onClick={onEdit}>Edit</Button>}
              {onSend && <Button size="sm" icon={ArrowUp} onAction={onSend} feedback={{ loading: "Sending", success: "Sent" }}>Send</Button>}
            </div>
          </header>
          <hr className="border-divider" />
        </>
      )}

      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {subject && <h3 className="text-body font-medium text-foreground">{subject}</h3>}
          <div className="flex items-start gap-3">
            <Avatar name={from.name} src={from.avatar} size="md" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="truncate text-body">
                <span className="font-medium text-foreground">{from.name}</span> <span className="text-muted-foreground">{from.email}</span>
              </p>
              {collapsible ? (
                <>
                  <div className="flex min-h-6 items-center gap-1 text-footnote text-muted-foreground">
                    <span className="min-w-0 truncate">to {[...to, ...(cc ?? [])].join(", ")}</span>
                    <IconButton
                      icon={ChevronDown}
                      label={detailsOpen ? "Hide message details" : "Show message details"}
                      size="sm"
                      aria-expanded={detailsOpen}
                      aria-controls={detailsId}
                      onClick={() => setDetailsOpen((o) => !o)}
                      className="tap size-6 text-muted-foreground [&_svg]:duration-moderate-01 [&_svg]:ease-productive aria-expanded:[&_svg]:rotate-180"
                    />
                  </div>
                  <div id={detailsId} className={cn("reveal motion-productive", detailsOpen && "reveal-open")} inert={!detailsOpen || undefined}>
                    <div><div className="pt-1"><DetailsGrid rows={detailRows} /></div></div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-1">
                    <div className="min-w-0 flex-1"><RecipientLine label="To" value={to} /></div>
                    {/* Add Cc / Bcc: only the ones not already there. */}
                    {editableRecipients && (
                      <div className="flex shrink-0 items-center gap-0.5">
                        <div className={cn("reveal-x motion-productive", !showCc && "reveal-x-open")}><div><Button variant="ghost" size="sm" className="h-6 px-1.5 text-muted-foreground" tabIndex={showCc ? -1 : 0} onClick={() => add("cc")}>Cc</Button></div></div>
                        <div className={cn("reveal-x motion-productive", !showBcc && "reveal-x-open")}><div><Button variant="ghost" size="sm" className="h-6 px-1.5 text-muted-foreground" tabIndex={showBcc ? -1 : 0} onClick={() => add("bcc")}>Bcc</Button></div></div>
                      </div>
                    )}
                  </div>
                  <div className={cn("reveal motion-productive", showCc && "reveal-open")} inert={!showCc || undefined}>
                    <div><RecipientLine label="Cc" value={cc ?? []} editable={editableRecipients} focusSignal={focusCc} onChange={onCcChange} onRemove={editableRecipients ? () => remove("cc") : undefined} /></div>
                  </div>
                  <div className={cn("reveal motion-productive", showBcc && "reveal-open")} inert={!showBcc || undefined}>
                    <div><RecipientLine label="Bcc" value={bcc ?? []} editable={editableRecipients} focusSignal={focusBcc} onChange={onBccChange} onRemove={editableRecipients ? () => remove("bcc") : undefined} /></div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        <span className="shrink-0 text-caption text-muted-foreground">{time}</span>
      </div>

      <hr className="border-divider" />
      <div className="text-body text-foreground">{children}</div>
      {attachments && attachments.length > 0 && <Attachments files={attachments} />}
    </article>
  )

  if (!onDiscard) return message
  // Only a discardable message gets the fold around it, so every other message keeps its one-element root.
  return (
    <div className={cn("reveal motion-productive", !discarded && "reveal-open")} inert={discarded || undefined}>
      <div>{message}</div>
    </div>
  )
}

/* ---------------- Thread ---------------- */

export interface EmailThreadProps {
  /** The messages, oldest first, each an EmailMessage. */
  children: React.ReactNode
  /** A reply drafted for the thread (an EmailMessage with draftedBy), after the latest message. */
  reply?: React.ReactNode
  /** The earlier messages are shown. Controlled; or leave it out and use defaultExpanded. */
  expanded?: boolean
  defaultExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  /** Names the list of messages for screen readers. */
  label?: string
  className?: string
}

type MessageLike = Partial<Pick<EmailMessageProps, "from" | "time" | "snippet">>

const firstName = (name: string) => name.split(/\s+/)[0]

/**
 * The row that stands for the folded messages: their senders' faces, how many, who, how it starts, and when.
 * It stays where it is when opened, so focus never moves; its words flip to say what a press does next.
 */
function EarlierRow({ messages, open, controls, onToggle }: { messages: MessageLike[]; open: boolean; controls: string; onToggle: () => void }) {
  const senders = messages.map((m) => m.from).filter((p): p is EmailParty => !!p)
  const unique = senders.filter((p, i) => senders.findIndex((q) => q.email === p.email) === i)
  const names = unique.map((p) => firstName(p.name)).join(", ")
  const snippet = messages.find((m) => m.snippet)?.snippet
  const first = messages[0]?.time
  const last = messages[messages.length - 1]?.time
  const when = typeof first === "string" && typeof last === "string" && first !== last ? `${first} to ${last}` : first
  const count = `${messages.length} earlier messages`
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      onClick={onToggle}
      className="group/earlier flex w-full min-h-control-lg items-center gap-2 scope-lg/3 border border-border-subtle bg-raised px-3 py-2 text-left text-body duration-fast-02 ease-productive hover:bg-hover active:bg-active focus-ring"
    >
      <span aria-hidden className="flex shrink-0">
        {unique.slice(0, 3).map((p, i) => (
          <Avatar key={p.email} name={p.name} src={p.avatar} size="sm" className={cn("ring-2 ring-raised", i > 0 && "-ml-1.5")} />
        ))}
      </span>
      <span className="shrink-0 font-medium text-foreground">{open ? `Hide ${count}` : count}</span>
      {/* What the fold holds fades while it's open: the messages themselves say it then. */}
      <span aria-hidden={open || undefined} className={cn("flex min-w-0 flex-1 items-center gap-2 duration-fast-02 ease-productive", open && "opacity-0")}>
        {names && <span className="shrink-0 text-muted-foreground">{names}</span>}
        {snippet && <span className="min-w-0 truncate text-muted-foreground max-sm:hidden">{snippet}</span>}
      </span>
      {when && <span className="shrink-0 text-caption text-muted-foreground max-sm:hidden">{when}</span>}
      <Icon as={ChevronDown} className="shrink-0 text-muted-foreground duration-moderate-01 ease-productive group-aria-expanded/earlier:rotate-180" />
    </button>
  )
}

/**
 * EmailThread: a conversation of EmailMessages, oldest first. With 4 or more, the first and the latest stay open and
 * the ones between fold into one "N earlier messages" row; pressing it unfolds them in place, rising in one by one.
 */
export function EmailThread({ children, reply, expanded, defaultExpanded = false, onExpandedChange, label = "Messages", className }: EmailThreadProps) {
  const [open, setOpen] = useControllable(expanded, defaultExpanded, onExpandedChange)
  const id = React.useId()
  const items = React.Children.toArray(children)
  const props = (n: React.ReactNode): MessageLike => (React.isValidElement(n) ? (n.props as MessageLike) : {})
  // Folding one message saves nothing: the row would be as tall as what it hides.
  const folds = items.length >= 4
  const first = items[0]
  const middle = folds ? items.slice(1, -1) : []
  const rest = folds ? [items[items.length - 1]] : items.slice(1)
  return (
    <section aria-label={label} className={cn("flex flex-col", className)}>
      {first}
      {folds && (
        <>
          <div className="mt-2">
            <EarlierRow messages={middle.map(props)} open={open} controls={id} onToggle={() => setOpen(!open)} />
          </div>
          <div id={id} className={cn("reveal motion-productive", open && "reveal-open")} inert={!open || undefined}>
            <div>
              {/* The stagger is set only while open, so the messages rise in each time they unfold. */}
              <div className={cn("flex flex-col gap-2 pt-2", open && "stagger")}>{middle}</div>
            </div>
          </div>
        </>
      )}
      {rest.map((m, i) => <div key={i} className="mt-2">{m}</div>)}
      {reply && <div className="mt-2">{reply}</div>}
    </section>
  )
}
