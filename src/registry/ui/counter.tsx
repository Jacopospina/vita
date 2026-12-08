import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/registry/lib/utils"
import { animateChildren } from "@/registry/ui/animated"

/**
 * Counter, how many are waiting: things left to do, unread messages. A number in a pill, at the end of a row or a tab.
 * Three sizes: sm 16 → beside a chevron or an icon · md 20 → rows and tabs · lg 24 → beside a title.
 * The tone says what the count asks for: neutral only counts, brand is new, error needs doing.
 * A word, not a number → Tag. Something new, without a count → HeaderGlobalAction's badge.
 */
const counterVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-pill leading-none whitespace-nowrap duration-fast-02 ease-productive",
  {
    variants: {
      tone: {
        neutral: "bg-layer-3 text-foreground",
        brand: "bg-primary text-primary-foreground",
        error: "bg-error text-on-color",
      },
      size: { sm: "h-4 min-w-4 px-1 text-caption", md: "h-5 min-w-5 px-1.5 text-caption", lg: "h-6 min-w-6 px-2 text-footnote" },
    },
    defaultVariants: { tone: "neutral", size: "md" },
  },
)

export interface CounterProps extends VariantProps<typeof counterVariants> {
  value: number
  /** Above it, the counter shows the cap and a plus: "99+". */
  max?: number
  /** What it counts, for screen readers: "left" reads "3 left". */
  label?: string
  className?: string
}

/** At zero it folds away sideways, its width closing instead of jumping. */
export function Counter({ value, max = 99, label, tone, size, className }: CounterProps) {
  const on = value > 0
  return (
    <span className={cn("reveal-x", on && "reveal-x-open")} aria-hidden={!on || undefined}>
      <span className="flex">
        <span className={cn(counterVariants({ tone, size }), !on && "scale-50 opacity-0", className)}>
          {/* Always a string, so crossing the cap still rolls ("99" to "99+") instead of swapping components. */}
          <span aria-hidden>{animateChildren(value > max ? `${max}+` : String(value))}</span>
          <span className="sr-only">{label ? `${value} ${label}` : value}</span>
        </span>
      </span>
    </span>
  )
}
