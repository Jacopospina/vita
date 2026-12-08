import { Information } from "@/registry/icons"
import { OperationalTag } from "@/registry/ui/tag"
import { Icon } from "@/registry/ui/icon"
import { Tooltip } from "@/registry/ui/tooltip"

/**
 * Vita's release stage, above the homepage headline. It looks hoverable (an operational tag: a real button that
 * underlines on hover, with an info glyph) and hover or focus tells makers where Vita stands today.
 */
export function StageBadge() {
  return (
    <Tooltip
      side="bottom"
      content={
        <>
          <span className="block">You can build on Vita today.</span>
          <span className="block">Breaking changes come with a note.</span>
          <span className="block">Phones aren't stable yet.</span>
        </>
      }
    >
      <OperationalTag tone="warning" aria-label="Experimental: where Vita stands today" className="cursor-help pl-1.5">
        <Icon as={Information} size="sm" />
        Experimental
      </OperationalTag>
    </Tooltip>
  )
}
