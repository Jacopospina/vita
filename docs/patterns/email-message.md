---
title: Email message
summary: One email, read or reviewed in place, or a thread of them. Subject, sender, recipients, message and attachments; when an agent drafted it, a provenance header says so and carries Discard, Edit and Send.
status: experimental
import: "import { EmailMessage, EmailThread } from \"@/components/vita/blocks/email-message\""
use_when:
  - Reviewing an email an agent drafted before it's sent
  - Showing a sent or received email inside a product (a thread, an activity log)
  - Reading a conversation of several emails → EmailThread
avoid_when:
  - A chat turn → ChatBubble
  - Writing an email from scratch → Form with a TextArea, or Composer
related: [avatar, ai-label, chat-bubble, composer, list-item, notification, disclosures]
---

## Anatomy

- **Provenance header** (when `draftedBy` is set). Sofia, "Drafted by {agent}" in the deep water (`text-ai`), and the actions: Discard, Edit, Send.
- **Subject and time.** The subject leads; the time sits top right. Inside a thread, leave the subject out: the thread's title says it.
- **Sender.** Avatar, name and address.
- **Recipients.** To always; Cc and Bcc only when they have recipients. With `expandableDetails` they fold into one "to …" line with a chevron.
- **Details** (with `expandableDetails`). From, Reply to, To, Cc, Bcc, Subject and Date on a grey fill under the sender; Reply to, Cc and Bcc only when set.
- **Message.** The body, after a hairline.
- **Attachments.** One row each: the file kind's glyph, the name, the kind and size, then Open and Download.
- **Thread** (`EmailThread`). The messages, oldest first; the first and the latest stay open, the ones between fold into one "N earlier messages" row, and a drafted `reply` comes last.

## Rules

1. **Say who wrote it.** An agent's draft always carries the provenance header; a person's message never does.
2. **Cc and Bcc appear only when used.** With `editableRecipients`, "Cc" and "Bcc" sit at the end of the To line; choosing one unfolds its line and focuses the field. Each added line has its own × to remove it, and it folds away.
3. **The decision lives in the header.** Send is the primary action; Edit steps down; Discard is quiet and red, kept apart from Send. Nothing to decide, no header actions.
4. **Discard asks nothing, Undo brings it back.** A draft can be restored, so Discard folds it away at once and a toast offers Undo for 8 seconds (*Common actions*, reversible delete).
5. **Fold what people already read.** A thread of 4 or more folds the messages between the first and the latest; fewer stay open, because the row would be as tall as what it hides.
6. **Details stay one press away.** A received message shows who it went to in one line; the chevron opens every field, pointing down when closed and up when open.
7. **Attachments are rows, never chips.** Each file is a list row a keyboard reaches, with its kind and size in words and its actions on the right.
8. **No shadow.** It sits on the page with a hairline, like every card.

## States

- **Earlier messages, folded.** The row shows the senders' faces, how many, who, how the first one starts and when. Hover washes it; it presses like a row.
- **Earlier messages, unfolded.** They open in place and rise in one after another (`reveal` with `stagger`); the row stays where it was and now reads "Hide N earlier messages", so a second press folds them again.
- **Details.** The chevron turns over (150ms) as the grid unfolds under the sender; closing reverses both.
- **Sending.** Send says "Sending" while `onSend`'s promise runs, then "Sent".
- **Discarded.** The draft folds away (150ms), then `onDiscard` runs; Undo unfolds it, runs `onRestore` and puts focus on the draft.
- **Reduced motion.** The folds and the turn of the chevron happen without movement, and the messages fade in instead of rising.

## Accessibility

- **The fold row is a button** with `aria-expanded` and `aria-controls`; folded messages are `inert`, so neither Tab nor a screen reader lands in them.
- **Focus never jumps.** Unfolding keeps focus on the row, opening details keeps it on the chevron, and Undo returns it to the restored draft.
- **The chevron has a name** that flips: "Show message details", "Hide message details".
- **Attachment actions name the file** ("Download rates.pdf"), so a list of them reads clearly.
- **Each message is an `article`** named by its subject, or "Message from {sender}" inside a thread; the thread is a section named by `label`.

## Example

```tsx
<EmailThread label="Access for the new team" reply={
  <EmailMessage from={indie} to={["sam.reyes@theo.ai"]} time="Now" draftedBy="Request assistant"
    onSend={send} onEdit={edit} onDiscard={discard} onRestore={restore}>…</EmailMessage>
}>
  {messages.map((m) => (
    <EmailMessage key={m.id} from={m.from} to={m.to} cc={m.cc} replyTo={m.replyTo} time={m.time} date={m.date}
      snippet={m.snippet} expandableDetails attachments={m.files}>{m.body}</EmailMessage>
  ))}
</EmailThread>
```

> [!NOTE] Keep a discarded draft mounted while its toast is open: Undo unfolds the same element. Remove it once the toast has gone.
