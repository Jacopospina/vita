import * as React from "react"

/**
 * useDropTarget, the browser's drag events for one place that takes a drop: it says whether something it accepts is
 * over it, and hands over the drop. Entering a child counts as staying, so the highlight never flickers while the
 * pointer crosses the zone's own text and icons. Something it doesn't accept passes over it untouched.
 *
 *   const files = useDropTarget({ accepts: (types) => types.includes("Files"), onDrop: (dt) => add(dt.files) })
 *   <div {...files.props} data-over={files.over || undefined}>
 *
 * Used by FileUploader (files from the desktop) and the drag-and-drop pattern (resources).
 */
export function useDropTarget({ accepts, onDrop, effect = "copy", disabled }: {
  /** Whether a drag carrying these types can land here. Only the types are readable until the drop. */
  accepts: (types: readonly string[]) => boolean
  onDrop: (data: DataTransfer) => void
  /** The cursor the browser shows over it. */
  effect?: "copy" | "move" | "link"
  disabled?: boolean
}) {
  const [over, setOver] = React.useState(false)
  const depth = React.useRef(0)
  const takes = (e: React.DragEvent) => !disabled && accepts(Array.from(e.dataTransfer?.types ?? []))
  const reset = React.useCallback(() => {
    depth.current = 0
    setOver(false)
  }, [])

  // A drag that ends anywhere (dropped elsewhere, Escape) ends the highlight too.
  React.useEffect(() => {
    if (!over) return
    window.addEventListener("dragend", reset, true)
    window.addEventListener("drop", reset, true)
    return () => {
      window.removeEventListener("dragend", reset, true)
      window.removeEventListener("drop", reset, true)
    }
  }, [over, reset])

  const props = {
    onDragEnter: (e: React.DragEvent) => {
      if (!takes(e)) return
      e.preventDefault()
      depth.current += 1
      setOver(true)
    },
    onDragOver: (e: React.DragEvent) => {
      if (!takes(e)) return
      e.preventDefault()
      e.dataTransfer.dropEffect = effect
    },
    onDragLeave: (e: React.DragEvent) => {
      if (!takes(e)) return
      depth.current = Math.max(0, depth.current - 1)
      if (depth.current === 0) setOver(false)
    },
    onDrop: (e: React.DragEvent) => {
      if (!takes(e)) return
      e.preventDefault()
      reset()
      onDrop(e.dataTransfer)
    },
  }
  return { over, props }
}
