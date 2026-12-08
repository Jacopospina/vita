import type { StatusKind } from "@/components/vita/status-indicator"
import taxonomy from "../../vita/taxonomy.json"
import { agents } from "./agents"

export type RunStatus = keyof typeof taxonomy.statuses.run

/** How a run's status shows, from the taxonomy. */
export const runStatusKind = (status: RunStatus) => taxonomy.statuses.run[status] as StatusKind

export interface Run {
  id: string
  agentId: string
  agentName: string
  status: RunStatus
  trigger: "Chat" | "Email" | "Schedule" | "API" | "Webhook"
  startedAt: string
  /** Null while the run is queued or running. */
  durationMs: number | null
  costUsd: number
}

// A fixed seed, so every eval sees the same 500 runs.
let seed = 20261208
const random = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296
const pick = <T>(items: T[]) => items[Math.floor(random() * items.length)]

const working = agents.filter((a) => a.runsToday > 0)
const triggers: Run["trigger"][] = ["Chat", "Chat", "Chat", "Email", "Email", "Schedule", "API", "Webhook"]
let startedAt = Date.parse("2026-12-08T09:00:00Z")

export const runs: Run[] = Array.from({ length: 500 }, (_, i) => {
  const roll = random()
  const status: RunStatus = i < 4 ? "Running" : i < 7 ? "Queued" : roll < 0.08 ? "Failed" : roll < 0.14 ? "Handed off" : "Succeeded"
  const finished = status !== "Queued" && status !== "Running"
  const agent = pick(working)
  startedAt -= Math.round(20_000 + random() * 600_000)
  const durationMs = finished ? Math.round(800 + random() ** 3 * 180_000) : null
  return {
    id: `run_${(4812 - i).toString()}`,
    agentId: agent.id,
    agentName: agent.name,
    status,
    trigger: pick(triggers),
    startedAt: new Date(startedAt).toISOString(),
    durationMs,
    costUsd: status === "Queued" ? 0 : Math.round((0.002 + random() ** 4 * 0.9) * 10_000) / 10_000,
  }
})
