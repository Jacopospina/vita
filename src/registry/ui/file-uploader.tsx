import * as React from "react"
import { Close, CheckmarkFilled, ErrorFilled, Upload } from "@/registry/icons"
import { cn } from "@/registry/lib/utils"
import { Icon } from "@/registry/ui/icon"
import { Button } from "@/registry/ui/button"
import { Label } from "@/registry/ui/form"
import { Thinking } from "@/registry/ui/thinking"
import { useExit } from "@/registry/hooks/use-exit"
import { useFlip } from "@/registry/hooks/use-flip"
import { useDropTarget } from "@/registry/hooks/use-drop-target"

/**
 * FileUploader, attach files. Two entry points, one list:
 *   button   → compact, in forms
 *   dropzone → primary task is uploading (imports, document collection)
 * Always state accepted types and max size up front; validate per file and explain the fix.
 */
export interface UploadFile {
  id: string
  name: string
  status: "uploading" | "complete" | "error"
  error?: string
}

export function FileUploader({ label, description, accept, multiple = true, maxSizeMb, variant = "dropzone", files, onFilesAdded, onRemove, disabled, className }: {
  label: string
  description?: string
  accept?: string
  multiple?: boolean
  maxSizeMb?: number
  variant?: "button" | "dropzone"
  files: UploadFile[]
  onFilesAdded: (files: File[]) => void
  onRemove: (id: string) => void
  disabled?: boolean
  className?: string
}) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  // Only files light it up: a record or a thread carried from elsewhere in the product passes over it.
  const drop = useDropTarget({ accepts: (types) => types.includes("Files"), onDrop: (data) => onFilesAdded(Array.from(data.files)), disabled })
  const id = React.useId()
  const hint = description ?? [accept && `Accepted: ${accept.replaceAll(",", ", ")}`, maxSizeMb && `Max ${maxSizeMb} MB per file`].filter(Boolean).join(" · ")
  const pick = () => inputRef.current?.click()
  // Always mounted, so removing a file lets the others glide up (FLIP) instead of snapping.
  const list = React.useRef<HTMLUListElement>(null)
  useFlip(list)
  return (
    <div className={cn("flex w-full max-w-xl flex-col gap-2", className)}>
      <div className="flex flex-col gap-1">
        <Label htmlFor={id} className="text-headline">{label}</Label>
        {hint && <p className="text-footnote text-helper">{hint}</p>}
      </div>
      <input ref={inputRef} id={id} type="file" className="sr-only" accept={accept} multiple={multiple} disabled={disabled} onChange={(e) => { onFilesAdded(Array.from(e.target.files ?? [])); e.target.value = "" }} />
      {variant === "button" ? (
        <Button variant="tertiary" size="md" icon={Upload} onClick={pick} disabled={disabled} className="w-fit">
          Add file{multiple ? "s" : ""}
        </Button>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={pick}
          {...drop.props}
          className={cn(
            "flex min-h-20 w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border-strong p-5 text-body text-muted-foreground",
            " duration-fast-02 ease-productive hover:bg-hover focus-ring disabled:pointer-events-none disabled:text-disabled-foreground",
            drop.over && "border-primary bg-selected",
          )}
        >
          <Icon as={Upload} size="md" className="text-primary" />
          <span><span className="text-link">Browse files</span> or drag and drop here</span>
        </button>
      )}
      <ul ref={list} className={cn("flex flex-col gap-2", files.length === 0 && "hidden")}>
        {files.map((f) => (
          <FileRow key={f.id} file={f} onRemove={onRemove} />
        ))}
      </ul>
    </div>
  )
}

function FileRow({ file: f, onRemove }: { file: UploadFile; onRemove: (id: string) => void }) {
  const [leaving, exit] = useExit()
  return (
            <li className={cn("flex flex-col scope-md/3 bg-layer-1", leaving ? "animate-exit-scale" : "animate-enter-slide-up", f.status === "error" && "outline outline-error")}>
              <div className="flex h-control-md items-center gap-2 pr-1 pl-3">
                <span className="min-w-0 flex-1 truncate text-body">{f.name}</span>
                {/* Status glyph swaps with an enter, never a pop: orb → drawn check / warning */}
                <span key={f.status} className="flex animate-enter-scale">
                  {f.status === "uploading" && <Thinking mode="basic" size="sm" tone="brand" label="Uploading" />}
                  {f.status === "complete" && <Icon as={CheckmarkFilled} className="text-success" label="Uploaded" draw="in" />}
                  {f.status === "error" && <Icon as={ErrorFilled} className="text-error" label="Upload failed" draw="in" />}
                </span>
                {f.status !== "uploading" && (
                  <button type="button" aria-label={`Remove ${f.name}`} onClick={() => exit(() => onRemove(f.id))} className="flex size-control-sm items-center justify-center rounded-sm text-muted-foreground hover:bg-hover hover:text-foreground focus-ring">
                    <Icon as={Close} />
                  </button>
                )}
              </div>
              {f.error && <p className="border-t border-border-subtle px-4 py-2 text-caption text-error-foreground">{f.error}</p>}
            </li>
  )
}
