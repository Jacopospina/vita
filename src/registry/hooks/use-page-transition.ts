import * as React from "react"
import { motionMs } from "@/registry/lib/utils"

/** The leave: the page's `stagger` regions sink out (fast-02, 20ms apart) before the next page takes their place. */
const LEAVE_MS = 200

/**
 * usePageTransition, the page transition. When `page` changes, the page on screen leaves first: `leaving` goes on its
 * container as `data-leaving`, and its `stagger` regions sink out in reading order, fast. Then the new page takes its
 * place and its regions rise in from blur, one after another. Only the page moves: the header and side nav stay still.
 *
 *   const [shown, leaving] = usePageTransition(path, { onSwap: () => document.getElementById("main-content")?.scrollTo({ top: 0 }) })
 *   <ShellMain data-leaving={leaving || undefined}><Page path={shown} /></ShellMain>
 *
 * `page` is anything comparable, a path or an id. A new change during the leave goes straight to the latest page.
 * Reduced motion swaps at once, and the new page fades in.
 */
export function usePageTransition<T>(page: T, { onSwap }: { onSwap?: () => void } = {}) {
  const [shown, setShown] = React.useState(page)
  const leaving = !Object.is(page, shown)
  const swapped = React.useRef(onSwap)
  React.useEffect(() => {
    swapped.current = onSwap
  })
  React.useEffect(() => {
    if (!leaving) return
    const t = window.setTimeout(() => {
      setShown(page)
      swapped.current?.()
    }, motionMs(LEAVE_MS))
    return () => window.clearTimeout(t)
  }, [page, leaving])
  return [shown, leaving] as const
}
