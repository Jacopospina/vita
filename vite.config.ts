import path from "node:path"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"
import { agentBrief } from "./scripts/agent-brief"

export default defineConfig({
  // The landing page carries a brief for agents that read HTML without running it (docs/decisions/agents-read-the-site.md).
  plugins: [react(), tailwindcss(), agentBrief()],
  base: "./",
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  server: { fs: { allow: ["."] } },
  // Four pages: the documentation (index.html), the showcase (showcase.html), what you can make (make.html) and the
  // specimen of the current theme (specimen.html).
  build: { rollupOptions: { input: { docs: path.resolve(import.meta.dirname, "index.html"), showcase: path.resolve(import.meta.dirname, "showcase.html"), make: path.resolve(import.meta.dirname, "make.html"), specimen: path.resolve(import.meta.dirname, "specimen.html") } } },
  test: { environment: "jsdom", globals: false, testTimeout: 15000, setupFiles: ["tests/setup.ts"], include: ["tests/**/*.test.{ts,tsx}"] },
} as never)
