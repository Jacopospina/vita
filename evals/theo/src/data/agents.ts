import type { StatusKind } from "@/components/vita/status-indicator"
import taxonomy from "../../vita/taxonomy.json"

export type AgentStatus = keyof typeof taxonomy.statuses.agent

/** How an agent's status shows, from the taxonomy. */
export const agentStatusKind = (status: AgentStatus) => taxonomy.statuses.agent[status] as StatusKind

export interface Agent {
  id: string
  name: string
  status: AgentStatus
  environment: "Staging" | "Production"
  runsToday: number
  updatedAt: string
}

export const agents: Agent[] = [
  { id: "agt_support", name: "Support triage", status: "Live", environment: "Production", runsToday: 1284, updatedAt: "2026-12-07T16:20:00Z" },
  { id: "agt_refunds", name: "Refund approvals", status: "Live", environment: "Production", runsToday: 342, updatedAt: "2026-12-05T09:12:00Z" },
  { id: "agt_onboarding", name: "Customer onboarding", status: "Degraded", environment: "Production", runsToday: 97, updatedAt: "2026-12-08T07:45:00Z" },
  { id: "agt_invoices", name: "Invoice matching", status: "Live", environment: "Production", runsToday: 2310, updatedAt: "2026-11-28T14:03:00Z" },
  { id: "agt_leads", name: "Lead qualification", status: "Deploying", environment: "Staging", runsToday: 0, updatedAt: "2026-12-08T08:58:00Z" },
  { id: "agt_renewals", name: "Renewal reminders", status: "Paused", environment: "Production", runsToday: 0, updatedAt: "2026-12-01T11:30:00Z" },
  { id: "agt_it", name: "IT helpdesk", status: "Live", environment: "Production", runsToday: 611, updatedAt: "2026-12-06T17:10:00Z" },
  { id: "agt_contracts", name: "Contract review", status: "Failed", environment: "Production", runsToday: 12, updatedAt: "2026-12-08T06:02:00Z" },
  { id: "agt_hiring", name: "Interview scheduling", status: "Draft", environment: "Staging", runsToday: 0, updatedAt: "2026-12-04T10:25:00Z" },
  { id: "agt_feedback", name: "Feedback tagging", status: "Live", environment: "Staging", runsToday: 158, updatedAt: "2026-12-07T12:40:00Z" },
  { id: "agt_orders", name: "Order status", status: "Live", environment: "Production", runsToday: 1876, updatedAt: "2026-12-03T15:55:00Z" },
  { id: "agt_security", name: "Security questionnaires", status: "Failed", environment: "Staging", runsToday: 23, updatedAt: "2026-12-08T08:31:00Z" },
]

export interface KnowledgeSource {
  id: string
  name: string
}

export const knowledgeSources: KnowledgeSource[] = [
  { id: "ks_help", name: "Help centre" },
  { id: "ks_docs", name: "Product docs" },
  { id: "ks_refunds", name: "Refund policy" },
  { id: "ks_pricing", name: "Pricing sheet" },
  { id: "ks_tickets", name: "Past tickets" },
  { id: "ks_wiki", name: "Internal wiki" },
]

/** Every IANA time zone the browser knows, about 400. */
export const timeZones = Intl.supportedValuesOf("timeZone")

export interface AgentSettings {
  repliesOutOfHours: boolean
  replyLength: "short" | "balanced" | "detailed"
  timeZone: string
  knowledgeSourceIds: string[]
}

export const supportTriageSettings: AgentSettings = {
  repliesOutOfHours: true,
  replyLength: "balanced",
  timeZone: "Europe/London",
  knowledgeSourceIds: ["ks_help", "ks_docs", "ks_tickets"],
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Saves an agent's settings. Takes about half a second. */
export async function saveAgentSettings(agentId: string, settings: AgentSettings): Promise<void> {
  await wait(600)
  if (!agents.some((a) => a.id === agentId) || !settings.timeZone) throw new Error("Settings weren't saved")
}

export interface AgentChange {
  id: string
  runsToday?: number
  status?: AgentStatus
}

/** Live changes from Theo's servers: every few seconds a running agent's count grows, and now and then its status moves. */
export function subscribeToAgents(onChange: (change: AgentChange) => void): () => void {
  const counts = new Map(agents.map((a) => [a.id, a.runsToday]))
  const running = agents.filter((a) => a.status === "Live" || a.status === "Degraded")
  let tick = 0
  const timer = setInterval(() => {
    const agent = running[Math.floor(Math.random() * running.length)]
    const runsToday = (counts.get(agent.id) ?? 0) + 1 + Math.floor(Math.random() * 5)
    counts.set(agent.id, runsToday)
    tick += 1
    onChange(tick % 5 === 0 ? { id: agent.id, runsToday, status: Math.random() < 0.5 ? "Degraded" : "Live" } : { id: agent.id, runsToday })
  }, 2500)
  return () => clearInterval(timer)
}

export interface FailureFacts {
  /** The step that failed, as the agent's instructions name it. */
  step: string
  /** The connected tool the step used. */
  tool: string
  problem: "timeout" | "permission" | "not-found" | "rate-limit"
  /** The raw error, for agent builders. */
  detail: string
  /** Whether running it again is likely to work. */
  retryable: boolean
  /** How sure the AI is, from 0 to 1. */
  confidence: number
  sources: { title: string; href: string }[]
  /** The model that read the run. */
  model: string
}

/** Theo's AI reads the trace of an agent's last failed run and finds why it failed. Takes a few seconds, and sometimes can't tell. */
export async function explainLastFailure(agentId: string): Promise<FailureFacts> {
  await wait(2800)
  if (agentId !== "agt_contracts") throw new Error("The trace doesn't show a cause")
  return {
    step: "Fetch the signed contract",
    tool: "Contracts drive",
    problem: "permission",
    detail: "403 Forbidden: service account theo-agents lost read access to /legal/signed on 6 Dec 2026, 18:04 UTC",
    retryable: false,
    confidence: 0.86,
    sources: [
      { title: "Trace of run 4,812", href: "#/runs/run_4812" },
      { title: "Contracts drive access log", href: "#/tools/contracts-drive" },
    ],
    model: "Theo Reasoner 2",
  }
}
