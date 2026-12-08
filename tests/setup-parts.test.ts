import { describe, it, expect } from "vitest"
import { parts } from "@/playground/setup"
import { getDoc } from "@/playground/docs"

// The menu row counts a part by its files and the page marks Setup by its `setup_files`: if they drift apart, one
// keeps asking after the other has stopped.
const bare = (path: string) => path.replace(/\/$/, "")

describe("Finish setting up Vita", () => {
  for (const part of parts)
    it(`${part.label} waits on files its page marks for setup`, () => {
      const [section, slug] = part.doc.split("/")
      const want = getDoc(section, slug)?.meta.setup_files
      expect(Array.isArray(want), `${part.doc} has setup_files`).toBe(true)
      for (const file of part.files) expect((want as string[]).map(bare)).toContain(bare(file))
    })
})
