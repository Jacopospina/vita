import * as React from "react"
import { CheckmarkFilled, ErrorFilled, type IconType } from "@/registry/icons"
import { cn, motionMs } from "@/registry/lib/utils"
import { SwapIcon } from "@/registry/ui/icon"
import { AnimatedText } from "@/registry/ui/animated"
import { Thinking, type ThinkingMode } from "@/registry/ui/thinking"

/**
 * Loading family. Vita never spins, it THINKS (see Thinking). Choose by SCOPE and DURATION:
 *   < 300ms           → show nothing (avoid flashes)
 *   known layout      → Skeleton (preferred: preserves layout, feels faster); text in a known style → ScrambleText
 *   a page's regions  → Pending runs the whole wait: nothing, then its Skeletons, then the content rising in
 *   a single action   → InlineLoading next to its trigger, or Button `loading`
 *   unknown layout    → Loading (thinking orb) in that region, with an overlay only if interaction must be blocked;
 *                       never over a whole page, whose frame shows at once
 *   known progress    → ProgressBar
 * Pick the thinking MODE by what is happening: basic (plain logic) · retrieving · generating · searching (agentic).
 */
export function Loading({ size = "md", mode = "basic", label = "Loading", overlay, className }: { size?: "sm" | "md" | "lg"; mode?: ThinkingMode; label?: string; overlay?: boolean; className?: string }) {
  const orb = <Thinking mode={mode} size={size === "sm" ? "md" : size === "md" ? "lg" : "xl"} label={label} tone={mode === "basic" ? "brand" : undefined} className={!overlay ? className : undefined} />
  if (!overlay) return orb
  return <div className={cn("absolute inset-0 z-40 flex items-center justify-center bg-overlay animate-enter-fade", className)}>{orb}</div>
}

/**
 * InlineLoading, status of a single operation, in place: "Saving…" → "Saved" → (fades). Also covers error.
 * ONE indicator that morphs between states, never several side by side: error → (Retry) → saving → saved,
 * or back to error. The glyph cross-fades (thinking ⇄ drawn check/error), the text morphs, the colour fades.
 *   onRetry  shown with an error: a "Retry" action that blends out as the retry starts.
 */
export function InlineLoading({ status = "active", description, mode = "basic", onRetry, className }: {
  status?: "active" | "finished" | "error" | "inactive"
  description?: React.ReactNode
  mode?: ThinkingMode
  onRetry?: () => void
  className?: string
}) {
  // Never pops: while inactive it keeps a zero-width slot; appearing/leaving fades and grows/collapses its width. Text never blurs.
  const [last, setLast] = React.useState({ status, description })
  if (status !== "inactive" && (status !== last.status || description !== last.description)) setLast({ status, description })
  const shown = status === "inactive" ? last : { status, description }
  const visible = status !== "inactive"
  const active = shown.status === "active"
  const error = shown.status === "error"
  // The last drawn glyph stays mounted under the thinking orb, so leaving "active" draws/fades it back in.
  const [glyph, setGlyph] = React.useState<IconType>(() => (error ? ErrorFilled : CheckmarkFilled))
  const nextGlyph = error ? ErrorFilled : shown.status === "finished" ? CheckmarkFilled : glyph
  if (nextGlyph !== glyph) setGlyph(() => nextGlyph)
  const layer = (on: boolean) => cn("motion-productive [grid-area:1/1]", on ? "scale-100 opacity-100 blur-none" : "scale-50 opacity-0 blur-xs")
  return (
    <div
      role="status"
      aria-live="polite"
      aria-hidden={!visible || undefined}
      className={cn("inline-grid items-center self-center motion-productive", visible ? "grid-cols-[1fr] opacity-100" : "grid-cols-[0fr] opacity-0", className)}
    >
      <div className="flex min-w-0 items-center overflow-hidden">
        <div className={cn("flex items-center gap-2 text-footnote leading-none whitespace-nowrap motion-productive", error ? "text-error-foreground" : "text-muted-foreground")}>
          <span aria-hidden className="grid size-4 shrink-0 place-items-center">
            <span className={layer(active)}>
              <Thinking mode={mode} size="sm" tone={mode === "basic" ? "brand" : undefined} label={typeof shown.description === "string" ? shown.description : "Working"} />
            </span>
            <span className={layer(!active)}>
              <SwapIcon as={glyph} className={error ? "text-error" : "text-success"} />
            </span>
          </span>
          <span className="inline-flex items-center">
            {shown.description && (typeof shown.description === "string" ? <AnimatedText>{shown.description}</AnimatedText> : shown.description)}
            {onRetry && (
              // Its spacing lives inside the collapsing column, so nothing is left behind when it blends out.
              <span className={cn("reveal-x motion-productive", error && "reveal-x-open")}>
                <span>
                  <span className="block pl-1.5">
                    <button
                      type="button"
                      tabIndex={error ? undefined : -1}
                      aria-hidden={!error || undefined}
                      onClick={onRetry}
                      className={cn("rounded-sm font-medium text-link underline-offset-2 hover:underline focus-ring motion-productive", error ? "opacity-100" : "opacity-0")}
                    >
                      Retry
                    </button>
                  </span>
                </span>
              </span>
            )}
          </span>
        </div>
      </div>
    </div>
  )
}

/**
 * Skeleton, placeholder shaped like the content that's coming. Match real dimensions.
 * `inline` stands in for words inside a line (a name in a sentence, a button's label, a heading): a span that sits on
 * the text's middle, so it can live in a <p>, a button or a heading, where a div can't.
 *
 *   <Text>Assigned to <Skeleton inline shape="text" className="w-24" /></Text>
 */
export function Skeleton({ className, shape = "rect", inline = false, ...props }: React.HTMLAttributes<HTMLElement> & { shape?: "rect" | "text" | "circle"; inline?: boolean }) {
  const Tag = inline ? "span" : "div"
  return (
    <Tag
      aria-hidden
      data-skeleton=""
      className={cn(
        "animate-shimmer bg-skeleton bg-linear-to-r from-transparent via-hover to-transparent bg-size-[200%_100%]",
        inline && "inline-block align-middle",
        shape === "text" && "h-3 rounded-sm",
        shape === "rect" && "rounded-md",
        shape === "circle" && "rounded-full",
        className,
      )}
      {...props}
    />
  )
}

/** SkeletonText, n lines, last one shorter. */
export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2", className)} aria-hidden>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} shape="text" className={i === lines - 1 ? "w-3/5" : "w-full"} />
      ))}
    </div>
  )
}

/** The loading timeline (docs/patterns/loading.md): a wait shorter than this shows nothing at all. */
const QUIET_MS = 300
/** Content that goes sinks out like a page leaving (usePageTransition). */
const LEAVE_MS = 200
/** The placeholder's fade under arriving content, `duration-fast-02`. */
const HANDOFF_MS = 110

/**
 * Pending, page loading for one region: it runs the wait so nobody times it by hand. For the first 300ms nothing shows
 * (the placeholder holds the space, unseen). Then the placeholder, Skeletons shaped like the content, rises in like the
 * page's other regions. When the content is ready it rises into its place while the placeholder fades out
 * under it, fast, and nothing shifts because the placeholder had the content's shape. Content that goes away (a new
 * query) sinks out first, like a page leaving.
 *
 *   <Pending ready={!!runs} placeholder={<SkeletonText lines={3} />}>{runs && <RunsTable runs={runs} />}</Pending>
 *
 * A line of text waits in the same Text it will fill, as an inline Skeleton, so the placeholder is exactly one line
 * tall at every size:
 *
 *   <Pending ready={!!plan} placeholder={<Text><Skeleton inline shape="text" className="w-64" /></Text>}>
 *     <Text>{plan?.name}</Text>
 *   </Pending>
 *
 * One per region, so a slow one never holds up the rest. Content that is only refreshing stays on screen with
 * InlineLoading beside its title: keep `ready` true while it refreshes.
 *
 * Pending is one box, so a parent's gap no longer spaces what's inside it: give the children, and the placeholder,
 * a Stack.
 */
export function Pending({ ready, placeholder, children, className }: {
  /** The content has arrived. */
  ready: boolean
  /** Skeletons in the content's shape; Loading only where the layout can't be known. */
  placeholder: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  // The content last shown stays, so it can sink out after the caller has dropped it.
  const [content, setContent] = React.useState(ready ? children : null)
  if (ready && content !== children) setContent(children)
  // waited: the quiet 300ms passed with nothing to show. handing: the placeholder was on screen and fades out under the
  // content. late: the content came after the page, so it rises in on its own (content there from the start enters
  // with the page). leaving: the content sinks out.
  const [was, setWas] = React.useState(ready)
  const [waited, setWaited] = React.useState(false)
  const [handing, setHanding] = React.useState(false)
  const [late, setLate] = React.useState(false)
  const [leaving, setLeaving] = React.useState(false)
  if (ready !== was) {
    setWas(ready)
    setWaited(false)
    setHanding(ready && waited)
    setLeaving(!ready)
    if (ready) setLate(true)
  }
  React.useEffect(() => {
    if (ready) return
    const t = window.setTimeout(() => setWaited(true), QUIET_MS)
    return () => window.clearTimeout(t)
  }, [ready])
  React.useEffect(() => {
    if (!handing) return
    const t = window.setTimeout(() => setHanding(false), motionMs(HANDOFF_MS))
    return () => window.clearTimeout(t)
  }, [handing])
  React.useEffect(() => {
    if (!leaving) return
    const t = window.setTimeout(() => setLeaving(false), motionMs(LEAVE_MS))
    return () => window.clearTimeout(t)
  }, [leaving])
  return (
    <div data-pending="" aria-busy={!ready || undefined} className={cn("grid", className)}>
      {(!ready || handing) && (
        <div aria-hidden className={cn("min-w-0 duration-fast-02 ease-productive-exit [grid-area:1/1]", !waited && !handing && "invisible", ready && "opacity-0")}>
          {/* One rise for the whole placeholder: in a stagger, a Skeleton's shimmer and the rise fight over one animation,
              so it either pops in or stops shimmering. --vita-i 0, so the region's place in the page's stagger adds no delay. */}
          <div className={cn((waited || handing) && "rise-in [--vita-i:0]")}>{placeholder}</div>
        </div>
      )}
      {(ready || leaving) && (
        <div data-leaving={leaving || undefined} className="min-w-0 [grid-area:1/1]">
          <div className={cn((late || leaving) && "stagger")}>{content}</div>
        </div>
      )}
    </div>
  )
}
