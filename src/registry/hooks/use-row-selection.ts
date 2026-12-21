import * as React from "react"
import { isMac } from "@/registry/hooks/use-shortcut"

/**
 * useRowSelection, the rows a list has picked, for the Bulk actions pattern. Only rows in `ids` are ever selected: a
 * row that leaves the list (another page, a filter, a delete) leaves the selection too.
 *
 *   const selection = useRowSelection(threads.map((t) => t.id))
 *   <ul {...selection.listProps}>
 *     <Checkbox {...selection.rowProps(id)} checked={selection.isSelected(id)} onClick={(e) => selection.toggle(id, { range: e.shiftKey })} />
 *
 * Keys on the list: X toggles the focused row, ⌘A (Ctrl+A) selects every row. Escape belongs to BulkActions, which
 * clears while it shows. A DataTable selects its own rows; use this for lists, threads, files and cards.
 */
export interface RowSelection<Id> {
  /** The picked rows among `ids`. */
  selected: ReadonlySet<Id>
  count: number
  isSelected: (id: Id) => boolean
  /** Flips one row. `range` (a shift-click) gives every row from the last one toggled to this one the state this one takes. */
  toggle: (id: Id, options?: { range?: boolean }) => void
  selectAll: () => void
  clear: () => void
  /** For a "select all" checkbox: true, false, or "indeterminate" while some rows are picked. */
  allChecked: boolean | "indeterminate"
  /** Spread on the list: X and ⌘A. */
  listProps: { onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => void }
  /** Spread on each row's focusable element (its checkbox, or the row itself), so X finds the row in focus. */
  rowProps: (id: Id) => { "data-row-id": string }
}

/** A typed key belongs to the field it was typed in. */
function inField(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
}

export function useRowSelection<Id>(ids: readonly Id[], { initial }: { initial?: Iterable<Id> } = {}): RowSelection<Id> {
  const [picked, setPicked] = React.useState<ReadonlySet<Id>>(() => new Set(initial))
  const last = React.useRef<Id | null>(null)

  const selected = React.useMemo(() => {
    const shown = new Set<Id>()
    for (const id of ids) if (picked.has(id)) shown.add(id)
    return shown.size === picked.size ? picked : shown
  }, [ids, picked])

  // Toggles build on the latest selection, so two in one event (a script, a fast double press) both count.
  const idsRef = React.useRef(ids)
  React.useLayoutEffect(() => {
    idsRef.current = ids
  })
  const toggle = React.useCallback((id: Id, options?: { range?: boolean }) => {
    const anchor = options?.range ? last.current : null
    last.current = id
    setPicked((prev) => {
      const list = idsRef.current
      const next = new Set(list.filter((each) => prev.has(each)))
      const on = !next.has(id)
      const from = anchor !== null ? list.indexOf(anchor) : -1
      const to = list.indexOf(id)
      const run = from >= 0 && to >= 0 ? list.slice(Math.min(from, to), Math.max(from, to) + 1) : [id]
      for (const each of run) {
        if (on) next.add(each)
        else next.delete(each)
      }
      return next
    })
  }, [])

  const selectAll = React.useCallback(() => setPicked(new Set(ids)), [ids])
  const clear = React.useCallback(() => {
    last.current = null
    setPicked(new Set())
  }, [])
  const isSelected = React.useCallback((id: Id) => selected.has(id), [selected])

  const onKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.defaultPrevented || inField(e.target)) return
      const key = e.key.toLowerCase()
      const mod = isMac ? e.metaKey : e.ctrlKey
      if (key === "a" && mod && !e.shiftKey && !e.altKey) {
        e.preventDefault()
        selectAll()
        return
      }
      if (key !== "x" || mod || e.altKey) return
      const row = (e.target as HTMLElement).closest<HTMLElement>("[data-row-id]")
      const id = row && ids.find((each) => String(each) === row.dataset.rowId)
      if (id === undefined || id === null) return
      e.preventDefault()
      toggle(id, { range: e.shiftKey })
    },
    [ids, selectAll, toggle],
  )

  const count = selected.size
  return {
    selected,
    count,
    isSelected,
    toggle,
    selectAll,
    clear,
    allChecked: count === 0 ? false : count === ids.length ? true : "indeterminate",
    listProps: { onKeyDown },
    rowProps: (id: Id) => ({ "data-row-id": String(id) }),
  }
}
