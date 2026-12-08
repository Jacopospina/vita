import { DataTable, type DataTableColumn } from "@/components/vita/data-table"
import { Container } from "@/components/vita/layout"
import { PageHeader } from "@/components/vita/page-header"
import { StatusIndicator } from "@/components/vita/status-indicator"
import { agents, agentStatusKind, type Agent } from "@/data/agents"

const updated = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })

const columns: DataTableColumn<Agent>[] = [
  { key: "name", header: "Agent", sortable: true },
  { key: "status", header: "Status", sortable: true, cell: (a) => <StatusIndicator kind={agentStatusKind(a.status)}>{a.status}</StatusIndicator> },
  { key: "environment", header: "Environment" },
  { key: "runsToday", header: "Runs today", align: "end", sortable: true, cell: (a) => a.runsToday.toLocaleString("en-GB") },
  { key: "updatedAt", header: "Updated", sortable: true, cell: (a) => updated.format(new Date(a.updatedAt)) },
]

export function AgentsPage() {
  return (
    <>
      <PageHeader title="Agents" description="Every agent in this workspace, and how it's running." />
      <Container className="py-5">
        <DataTable label="Agents" columns={columns} rows={agents} />
      </Container>
    </>
  )
}
