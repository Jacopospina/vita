import * as React from "react"
import { motionMs } from "@/registry/lib/utils"

/** The leave: the page's `stagger` regions sink out (fast-02, 20ms apart) before the next page takes their place. */
const LEAVE_MS = 200
/** The longest a new page waits unseen for its content before it rises with whatever placeholders it still shows. */
export const PAGE_WAIT_MS = 1500
/** What still loading looks like in a page: a Skeleton, or a Pending region that hasn't got its content. Other busy
 * parts (an active ProgressBar, a busy Button) are the page's content, so they never hold it. */
const STILL_LOADING = '[data-skeleton], [data-pending][aria-busy="true"]'

/**
 * usePageTransition, the page transition. When `page` changes, the page on screen leaves first: `leaving` goes on its
 * container as `data-leaving`, and its `stagger` regions sink out in reading order, fast. Then the new page takes its
 * place and its regions rise in, one after another. Only the page moves: the header and side nav stay still.
 *
 *   const main = useRef<HTMLElement>(null)
 *   const [shown, leaving] = usePageTransition(path, { container: main, onSwap: () => main.current?.scrollTo({ top: 0 }) })
 *   <ShellMain ref={main} data-leaving={leaving || undefined}><Page path={shown} /></ShellMain>
 *
 * Nothing shows between two pages. Given its `container`, a new page that still shows placeholders waits unseen
 * (`data-waiting` on the container, its regions held at their first frame) until they're gone or `PAGE_WAIT_MS` has
 * passed, then rises whole, so nobody sees its skeletons rise and then turn into content.
 *
 * `page` is anything comparable, a path or an id. A new change during the leave goes straight to the latest page.
 * Reduced motion swaps at once, and the new page fades in without waiting.
 */
export function usePageTransition<T>(page: T, { onSwap, container }: { onSwap?: () => void; container?: React.RefObject<HTMLElement | null> } = {}) {
  const [shown, setShown] = React.useState(page)
  const leaving = !Object.is(page, shown)
  const swapped = React.useRef(onSwap)
  // The page last held or let through: the first page, and a re-run of the same one, never wait.
  const seen = React.useRef(shown)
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
  // Before paint, so a page that is still loading never shows a frame of itself before it is held. The flag is set on
  // the element itself: holding and releasing the page is a style change, with nothing for React to draw again.
  React.useLayoutEffect(() => {
    if (Object.is(seen.current, shown)) return
    seen.current = shown
    const root = container?.current
    if (!root || !motionMs(LEAVE_MS) || !root.querySelector(STILL_LOADING)) return
    root.setAttribute("data-waiting", "")
    const observer = new MutationObserver(() => {
      if (!root.querySelector(STILL_LOADING)) release()
    })
    // On the clock too: a tab out of sight plays nothing, and a page that never finishes still has to show.
    const cap = window.setTimeout(() => release(), PAGE_WAIT_MS)
    function release() {
      observer.disconnect()
      window.clearTimeout(cap)
      root?.removeAttribute("data-waiting")
    }
    observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-busy", "data-skeleton"] })
    return release
  }, [shown, container])
  return [shown, leaving] as const
}
