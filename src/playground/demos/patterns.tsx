import * as React from "react"
import { cn } from "@/registry/lib/utils"
import { Add, Edit, TrashCan, Download, Copy, Filter, Close, TextBold, TextItalic, TextUnderline, TextStrikethrough, ListBulleted, ListNumbered, Link as LinkIcon, Code, Renew, Locked, Information, DataBase, Security, Plug, Bot, Notification, InformationFilled, CheckmarkFilled, WarningAltFilled, ErrorFilled } from "@/registry/icons"
import { Report, Magnify as SearchPict, Warning_01 as ErrorPict } from "@/registry/pictograms"
import type { DemoMap } from "./types"
import { Stack, Inline, Grid, Column } from "@/registry/ui/layout"
import { Text } from "@/registry/ui/text"
import { Button, IconButton, ButtonSet } from "@/registry/ui/button"
import { EmptyState } from "@/registry/ui/empty-state"
import { StatusIndicator } from "@/registry/ui/status-indicator"
import { ListItem, ListGroup, ListSection } from "@/registry/ui/list-item"
import { IconPlaceholder } from "@/registry/ui/icon-placeholder"
import { PageHeader } from "@/registry/ui/page-header"
import { GlobalSearch } from "@/registry/blocks/global-search"
import { SelectionToolbar, editActions, type SelectionAction } from "@/registry/blocks/selection-toolbar"
import { Kpi, KpiGroup } from "@/registry/ui/kpi"
import { Truncate } from "@/registry/ui/truncate"
import { LoginBlock } from "@/registry/blocks/login"
import { DataTable } from "@/registry/ui/data-table"
import { Search } from "@/registry/ui/search"
import { Tag, SelectableTag } from "@/registry/ui/tag"
import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox"
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent, Disclosure, DisclosureTrigger, DisclosureContent } from "@/registry/ui/accordion"
import { Popover, PopoverTrigger, PopoverContent } from "@/registry/ui/popover"
import { TextInput } from "@/registry/ui/text-input"
import { Select, SelectOption } from "@/registry/ui/select"
import { Dropdown } from "@/registry/ui/dropdown"
import { Toggle } from "@/registry/ui/toggle"
import { Tile } from "@/registry/ui/tile"
import { Toolbar, ToolbarButton, ToolbarSeparator, ToolbarToggle, ToolbarToggleGroup } from "@/registry/ui/toolbar"
import { OverflowMenu } from "@/registry/ui/menu-button"
import { MenuItem, MenuSeparator } from "@/registry/ui/menu"
import { InlineNotification, toast } from "@/registry/ui/notification"
import { gotcha } from "@/registry/ui/gotcha"
import { ConfirmModal } from "@/registry/ui/modal"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/registry/ui/tabs"
import { Pending, Skeleton, InlineLoading } from "@/registry/ui/loading"
import { Tooltip } from "@/registry/ui/tooltip"
import { Icon } from "@/registry/ui/icon"
import { StructuredList } from "@/registry/ui/structured-list"
import { Form, FormActions, FluidForm } from "@/registry/ui/form"
import { ProgressIndicator } from "@/registry/ui/progress-indicator"
import { agents, agentColumns } from "./data"
import { ShellDemo } from "./feedback"
import { Activity, Dashboard, Document, Help, Search as SearchIcon, Settings, UserMultiple } from "@/registry/icons"
import { Shell, Header, HeaderGlobalAction, ShellBody, LeftPanel, ShellMain } from "@/registry/ui/ui-shell"
import { SideNavigation, type SideNavigationSection, type SideNavigationTheme } from "@/registry/blocks/side-navigation"
import { Counter } from "@/registry/ui/counter"

const theoSetup = [
  { id: "connect-tools", label: "Connect your tools", href: "#connect-tools" },
  { id: "invite-team", label: "Invite your team", href: "#invite-team" },
]

const theoNav: SideNavigationSection[] = [
  // With no icon, the checklist stands in a section of its own, so the tiled rows' labels still line up.
  { items: [{ id: "setup", label: "Finish setting up", badge: <Counter value={theoSetup.length} label="left" tone="error" size="sm" />, items: theoSetup }] },
  {
    items: [
      { id: "dashboard", label: "Dashboard", href: "#dashboard", icon: Dashboard },
      {
        id: "agents",
        label: "Agents",
        icon: Bot,
        items: [
          { id: "all-agents", label: "All agents", href: "#agents" },
          { id: "templates", label: "Templates", href: "#templates" },
          { id: "evaluations", label: "Evaluations", href: "#evaluations" },
        ],
      },
      { id: "runs", label: "Runs", href: "#runs", icon: Activity },
      {
        id: "knowledge",
        label: "Knowledge",
        icon: Document,
        items: [
          { id: "sources", label: "Sources", href: "#sources" },
          { id: "collections", label: "Collections", href: "#collections" },
        ],
      },
    ],
  },
  {
    title: "Workspace",
    items: [
      { id: "members", label: "Members", href: "#members", icon: UserMultiple },
      {
        id: "settings",
        label: "Settings",
        icon: Settings,
        items: [
          { id: "general", label: "General", href: "#general" },
          { id: "billing", label: "Billing", href: "#billing" },
          { id: "connections", label: "Connections", href: "#connections" },
          { id: "security", label: "Security", href: "#security" },
        ],
      },
    ],
  },
]

const theoPages = theoNav.flatMap((s) => s.items).flatMap((e) => ("items" in e ? e.items : [e]))

/** The pattern in a framed shell: links change the page beside it, and the account menu opens the Account page. */
function SideNavigationDemo({ start = "dashboard" }: { start?: string }) {
  const [page, setPage] = React.useState(start)
  const [theme, setTheme] = React.useState<SideNavigationTheme>("auto")
  return (
    <div className="h-120 overflow-hidden scope-lg/6.5 border border-border-subtle [&>div]:h-full">
      <Shell>
        <Header productName="Theo" actions={<><HeaderGlobalAction icon={SearchIcon} label="Search" /><HeaderGlobalAction icon={Notification} label="Notifications" /><HeaderGlobalAction icon={Help} label="Help" /></>} />
        <ShellBody>
          <LeftPanel>
            <SideNavigation
              sections={theoNav}
              current={page}
              onNavigate={(l) => setPage(l.id)}
              account={{ name: "Indie Novak", email: "indie@theo.ai" }}
              theme={theme}
              onThemeChange={setTheme}
              onAccount={() => setPage("account")}
              onLogOut={() => toast({ title: "Logged out" })}
            />
          </LeftPanel>
          <ShellMain className="px-6 pb-6">
            <Stack gap="md">
              <Text variant="title-2">{page === "account" ? "Account" : theoPages.find((p) => p.id === page)?.label}</Text>
              <Tile className="h-32" />
              <Tile className="h-32" />
            </Stack>
          </ShellMain>
        </ShellBody>
      </Shell>
    </div>
  )
}

function FilteringDemo() {
  const [q, setQ] = React.useState("")
  const [statuses, setStatuses] = React.useState<string[]>(["Deploying", "Degraded"])
  const [team, setTeam] = React.useState("")
  const all = ["Live", "Deploying", "Degraded", "Paused"]
  const rows = agents.filter((s) => (!statuses.length || statuses.includes(s.status)) && (!team || s.team === team) && (s.name + s.team).toLowerCase().includes(q.toLowerCase())).slice(0, 6)
  const applied = [...statuses.map((s) => ({ k: "status", v: s })), ...(team ? [{ k: "team", v: team }] : [])]
  const clear = () => { setStatuses([]); setTeam("") }
  // The data table's own toolbar: search, the applied filters and the filter popover sit on ONE row above the table.
  return (
    <DataTable
      label="Filtered agents"
      title="Agents"
      description={<span aria-live="polite">{rows.length} results</span>}
      size="md"
      columns={agentColumns}
      rows={rows}
      toolbar={
        <>
          <Search variant="toolbar" size="md" placeholder="Search agent or team" value={q} onValueChange={setQ} />
          {applied.map((a) => <Tag key={a.k + a.v} tone="outline" onDismiss={() => (a.k === "status" ? setStatuses((x) => x.filter((y) => y !== a.v)) : setTeam(""))}>{a.v}</Tag>)}
          {/* Opens and closes sideways (its gap too), so the search beside it never snaps to a new width. */}
          <div className={cn("reveal-x motion-productive", applied.length ? "reveal-x-open" : "-ml-2")} inert={!applied.length || undefined}>
            <div><Button size="sm" variant="ghost" className="whitespace-nowrap" onClick={clear}>Clear filters</Button></div>
          </div>
          <Popover>
            <PopoverTrigger asChild><Button variant="secondary" icon={Filter}>Filter{applied.length ? ` (${applied.length})` : ""}</Button></PopoverTrigger>
            <PopoverContent className="w-72">
              <Stack gap="md">
                <CheckboxGroup legend="Status">{all.map((s) => <Checkbox key={s} label={s} checked={statuses.includes(s)} onCheckedChange={(c) => setStatuses((x) => (c ? [...x, s] : x.filter((y) => y !== s)))} />)}</CheckboxGroup>
                <Dropdown label="Team" items={["Support", "Finance", "Sales"].map((c) => ({ value: c, label: c }))} value={team} onValueChange={setTeam} />
              </Stack>
            </PopoverContent>
          </Popover>
        </>
      }
      emptyState={<EmptyState size="sm" pictogram={SearchPict} title="No agents match these filters" action={<Button variant="tertiary" onClick={() => { clear(); setQ("") }}>Clear all filters</Button>} />}
    />
  )
}

function ReadOnlyDemo() {
  const [editing, setEditing] = React.useState(false)
  return (
    <Stack gap="md" className="max-w-lg">
      <Inline justify="between"><Text variant="title-3">Workspace settings</Text>{editing ? <IconButton icon={Close} label="Discard changes" shortcut="escape" onClick={() => setEditing(false)} /> : <Button variant="ghost" icon={Edit} shortcut="mod+e" onClick={() => setEditing(true)}>Edit</Button>}</Inline>
      {editing ? (
        <Form onSubmit={(e) => { e.preventDefault(); setEditing(false); gotcha("Settings saved") }}>
          <TextInput label="Workspace name" defaultValue="Theo Support" />
          <TextInput label="Default model" defaultValue="Theo Large" />
          <TextInput label="Workspace ID" defaultValue="ws_8f2k1" readOnly helperText="Set by the system" />
          <FormActions><Button type="submit" shortcut="mod+s">Save</Button></FormActions>
        </Form>
      ) : (
        <StructuredList flush condensed label="Workspace settings" columns={["Field", "Value"]} rows={[{ id: "1", cells: ["Workspace name", "Theo Support"] }, { id: "2", cells: ["Default model", "Theo Large"] }, { id: "3", cells: ["Workspace ID", <Inline key="x" gap="2xs">ws_8f2k1<Icon as={Locked} label="Set by the system" className="text-helper" /></Inline>] }]} />
      )}
    </Stack>
  )
}

function TextToolbarDemo() {
  return (
    <Stack gap="sm" className="max-w-2xl">
      <Toolbar label="Formatting">
        <ToolbarToggleGroup type="multiple" defaultValue={["bold"]} aria-label="Text style">
          <ToolbarToggle value="bold" icon={TextBold} label="Bold (⌘B)" />
          <ToolbarToggle value="italic" icon={TextItalic} label="Italic (⌘I)" />
          <ToolbarToggle value="underline" icon={TextUnderline} label="Underline (⌘U)" />
          <ToolbarToggle value="strike" icon={TextStrikethrough} label="Strikethrough" />
        </ToolbarToggleGroup>
        <ToolbarSeparator />
        <ToolbarToggleGroup type="single" aria-label="List">
          <ToolbarToggle value="ul" icon={ListBulleted} label="Bulleted list" />
          <ToolbarToggle value="ol" icon={ListNumbered} label="Numbered list" />
        </ToolbarToggleGroup>
        <ToolbarSeparator />
        <ToolbarButton icon={LinkIcon} label="Insert link (⌘K)" />
        <ToolbarButton icon={Code} label="Code" />
      </Toolbar>
      <div contentEditable suppressContentEditableWarning className="min-h-32 scope-md/3 border border-border-field bg-field p-3 text-body focus-ring">
        <b>Select text</b> and use the toolbar. Tab reaches the toolbar once; arrow keys move between tools.
      </div>
    </Stack>
  )
}

function DisabledDemo() {
  return (
    <Stack gap="lg" className="max-w-md">
      <Inline wrap>
        <Button disabled>Disabled</Button>
        <Tooltip content="Connect at least one knowledge source to deploy"><span tabIndex={0} className="rounded-md focus-ring"><Button disabled className="pointer-events-none">Deploy</Button></span></Tooltip>
        <Text variant="footnote" tone="muted">← explain why when it isn't obvious</Text>
      </Inline>
      <TextInput label="Model" disabled defaultValue="Locked while a deployment runs" />
      <Toggle label="Allow web browsing" disabled helperText="Your admin has turned this off" />
      <InlineNotification kind="info" title="Read-only access" subtitle="Ask a workspace admin for edit rights." />
    </Stack>
  )
}

function CommonActionsDemo() {
  const [del, setDel] = React.useState(false)
  return (
    <Stack gap="lg">
      <PageHeader
        breadcrumb={[{ label: "Agents", href: "#" }, { label: "Support triage" }]}
        title="Support triage"
        status={<StatusIndicator kind="success">Live</StatusIndicator>}
        description="Answers and routes support tickets · Theo Large · Production"
        actions={<><Button variant="secondary" icon={Copy}>Duplicate</Button><Button icon={Renew}>Redeploy</Button><OverflowMenu label="More actions"><MenuItem icon={Edit}>Edit</MenuItem><MenuItem icon={Download}>Export config</MenuItem><MenuSeparator /><MenuItem icon={TrashCan} danger onSelect={() => setDel(true)}>Delete agent</MenuItem></OverflowMenu></>}
        tabs={<Tabs defaultValue="o"><TabsList><TabsTrigger value="o">Overview</TabsTrigger><TabsTrigger value="h">History</TabsTrigger></TabsList><TabsContent value="o" /><TabsContent value="h" /></Tabs>}
      />
      <ConfirmModal danger open={del} onOpenChange={setDel} title="Delete Support triage?" description="It stops answering tickets and its run history is removed." confirmLabel="Delete agent" onConfirm={() => setDel(false)} />
    </Stack>
  )
}

function LoadingPatternDemo() {
  const [loaded, setLoaded] = React.useState(false)
  React.useEffect(() => { if (!loaded) { const t = setTimeout(() => setLoaded(true), 1800); return () => clearTimeout(t) } }, [loaded])
  return (
    <Stack gap="md">
      <Inline><Button variant="secondary" icon={Renew} onClick={() => setLoaded(false)}>Reload</Button><InlineLoading status={loaded ? "inactive" : "active"} description="Loading dashboard" /></Inline>
      <Grid gutter="narrow">
        {[0, 1, 2].map((i) => (
          <Column key={i} sm={4} md={4} lg={5}>
            <Tile className="h-32">
              <Pending
                ready={loaded}
                placeholder={
                  <Stack gap="xs">
                    <Text variant="footnote" as="div"><Skeleton shape="text" className="inline-block w-1/3 align-middle" /></Text>
                    <Text variant="title-1" as="div"><Skeleton className="inline-block h-6 w-1/2 align-middle" /></Text>
                  </Stack>
                }
              >
                <Stack gap="xs">
                  <Text variant="footnote" tone="muted">{["Runs today", "Handoffs", "Resolved"][i]}</Text>
                  <Text variant="title-1" className="tabular-nums">{[128, 42, 87][i]}</Text>
                </Stack>
              </Pending>
            </Tile>
          </Column>
        ))}
      </Grid>
      <Pending ready={loaded} placeholder={<Text as="div"><Skeleton shape="text" className="inline-block w-64 max-w-full align-middle" /></Text>}>
        <Text tone="muted">Content loaded, layout didn't shift.</Text>
      </Pending>
    </Stack>
  )
}

export const patternDemos: DemoMap = {
  "patterns/common-actions": [
    { title: "Page-level actions", description: "1 primary · ≤2 secondary · rest in overflow · destructive last & confirmed.", render: () => <CommonActionsDemo /> },
    {
      title: "With KPIs on the right",
      description: "For overview pages: the few numbers that summarise the page sit on the right of the title.",
      render: () => (
        <PageHeader
          breadcrumb={[{ label: "Agents", href: "#" }, { label: "Support triage" }]}
          title="Support triage"
          status={<StatusIndicator kind="success">Live</StatusIndicator>}
          description="Answers and routes support tickets · Theo Large · Production"
          kpis={
            <KpiGroup bare>
              <Kpi size="sm" label="Runs today" value={12840} delta={0.12} period="vs yesterday" />
              <Kpi size="sm" label="Resolved" value={0.94} format={{ style: "percent" }} delta={0.02} />
              <Kpi size="sm" label="Median reply" value={38} format={{ style: "unit", unit: "second", unitDisplay: "narrow" }} delta={-0.08} better="down" />
            </KpiGroup>
          }
        />
      ),
    },
  ],
  "patterns/dialogs": [
    {
      title: "Choosing the right dialog",
      render: () => (
        <StructuredList label="Dialog choice" columns={["Need", "Use", "Blocks page?"]} rows={[
          { id: "1", cells: ["Confirm a destructive action", "ConfirmModal danger", "Yes"] },
          { id: "2", cells: ["Short focused task (≤ 5 fields)", "Modal (transactional)", "Yes"] },
          { id: "3", cells: ["Edit while seeing the page", "RightPanel", "No"] },
          { id: "4", cells: ["A couple of options next to a control", "Popover", "No"] },
          { id: "5", cells: ["Explain a term", "Toggletip", "No"] },
          { id: "6", cells: ["Confirm something happened", "Toast", "No"] },
        ]} />
      ),
    },
  ],
  "patterns/disabled-states": [{ title: "Disabled vs hidden vs explained", render: () => <DisabledDemo /> }],
  "patterns/disclosures": [
    {
      title: "Disclosure, accordion, expandable content",
      render: () => (
        <Stack gap="lg" className="max-w-lg">
          <Disclosure>
            <DisclosureTrigger asChild><Button variant="ghost" size="sm">Show advanced options</Button></DisclosureTrigger>
            <DisclosureContent><Stack gap="md"><TextInput label="Custom webhook URL" /><Toggle label="Retry on failure" defaultChecked /></Stack></DisclosureContent>
          </Disclosure>
          <Accordion type="single" collapsible><AccordionItem value="a"><AccordionTrigger>Guardrails</AccordionTrigger><AccordionContent>Never issue refunds above $200 without approval.</AccordionContent></AccordionItem><AccordionItem value="b"><AccordionTrigger>Escalation</AccordionTrigger><AccordionContent>Hand off to the Support queue after 2 failed answers.</AccordionContent></AccordionItem></Accordion>
        </Stack>
      ),
    },
  ],
  "patterns/empty-states": [
    { title: "First use", render: () => <EmptyState size="lg" pictogram={Report} title="Create your first agent" description="Describe what it should do, connect your tools and deploy. It takes about five minutes." action={<Button icon={Add}>Create agent</Button>} secondaryAction={<Button variant="ghost">Start from a template</Button>} /> },
    { title: "No results", render: () => <EmptyState pictogram={SearchPict} title="No results for “suport”" description="Check the spelling or search by agent ID." action={<Button variant="tertiary">Clear search</Button>} /> },
    { title: "Error", render: () => <EmptyState pictogram={ErrorPict} title="We couldn't load agents" description="The connection timed out. Your agents are still running." action={<Button variant="tertiary" icon={Renew}>Try again</Button>} /> },
    {
      title: "Small, inside a panel, with a secondary action",
      render: () => (
        <div className="flex h-64 max-w-sm scope-lg border border-border-subtle">
          <EmptyState size="sm" pictogram={Report} title="No reports yet" description="Reports appear here after an agent's first run." action={<Button size="sm">Run an agent</Button>} secondaryAction={<Button size="sm" variant="ghost">Learn about reports</Button>} />
        </div>
      ),
    },
  ],
  "patterns/filtering": [{ title: "Search + filter popover + applied tags", render: () => <FilteringDemo /> }],
  "patterns/fluid-styles": [
    {
      title: "Fluid vs default",
      render: () => (
        <Grid gutter="wide">
          <Column sm={4} md={8} lg={8}><Stack gap="sm"><Text variant="headline">Fluid (dense data entry)</Text><FluidForm><TextInput label="Agent name" defaultValue="Support triage" /><TextInput label="Owner" defaultValue="Support" /><Select label="Model" defaultValue="large"><SelectOption value="large">Theo Large</SelectOption><SelectOption value="fast">Theo Fast</SelectOption></Select><TextInput label="Max concurrent runs" defaultValue="12" /></FluidForm></Stack></Column>
          <Column sm={4} md={8} lg={8}><Stack gap="sm"><Text variant="headline">Default</Text><Stack gap="md"><TextInput label="Agent name" defaultValue="Support triage" /><TextInput label="Owner" defaultValue="Support" /></Stack></Stack></Column>
        </Grid>
      ),
    },
  ],
  "patterns/forms": [
    {
      title: "Multi-step form",
      render: () => (
        <Stack gap="xl" className="max-w-xl">
          <ProgressIndicator steps={[{ label: "Purpose" }, { label: "Knowledge" }, { label: "Review" }]} current={1} />
          <Form>
            <Text variant="title-3">Knowledge</Text>
            <Select label="Source type" defaultValue="site"><SelectOption value="site">Help center</SelectOption><SelectOption value="drive">Shared drive</SelectOption></Select>
            <TextInput label="Help center URL" inputMode="url" />
            <TextInput label="Pages to exclude" optional />
            <ButtonSet><Button variant="secondary">Back</Button><Button>Continue to review</Button></ButtonSet>
          </Form>
        </Stack>
      ),
    },
  ],
  "patterns/right-panel": [
    { title: "Floating right panel", description: "Same inset, radius and glass as the left panel. Opened from a header action; × or Esc closes it.", render: () => <ShellDemo right /> },
    { title: "Edit in context", description: "Header · content · one primary action in an inset footer. No Cancel.", render: () => <ShellDemo edit /> },
  ],
  "patterns/global-search": [
    {
      title: "Global search in the header",
      description: "Click the capsule (or ⌘⇧K here): type “agent” or “run”; arrows move, Enter opens, Esc clears then dismisses.",
      render: () => (
        <Inline justify="end">
          <GlobalSearch
            placeholder="Search Theo"
            shortcut="mod+shift+k"
            items={[
              { id: "a1", label: "Support triage", group: "Agents", description: "Live · Zendesk", onSelect: () => toast({ kind: "success", title: "Opening Support triage" }) },
              { id: "a2", label: "Refund assistant", group: "Agents", description: "Draft", onSelect: () => toast({ kind: "success", title: "Opening Refund assistant" }) },
              { id: "r1", label: "Run 8812", group: "Runs", description: "Failed · 2 min ago", onSelect: () => toast({ kind: "success", title: "Opening Run 8812" }) },
              { id: "s1", label: "Team members", group: "Settings", onSelect: () => toast({ kind: "success", title: "Opening Team members" }) },
              { id: "s2", label: "Agent defaults", group: "Settings", onSelect: () => toast({ kind: "success", title: "Opening Agent defaults" }) },
            ]}
          />
        </Inline>
      ),
    },
  ],
  "patterns/global-header": [{ title: "Global header", description: "Name → nav → search · notifications (opens the right panel) · help · account.", render: () => <ShellDemo right /> }],
  "patterns/loading": [{ title: "Skeleton → content without layout shift", render: () => <LoadingPatternDemo /> }],
  "patterns/login": [{ title: "Two-step login", render: () => <div className="flex justify-center py-8"><LoginBlock productName="Theo" signupHref="#" onSso={() => toast({ title: "Redirecting to your identity provider…" })} onSubmit={async () => { await new Promise((r) => setTimeout(r, 900)); throw new Error("x") }} /></div> }],
  "patterns/notifications": [
    {
      title: "Which notification?",
      render: () => (
        <StructuredList label="Notification choice" columns={["Situation", "Use", "Persistence"]} rows={[
          { id: "1", cells: ["User just did something and it worked", "Toast (success)", "Auto-dismiss 5s"] },
          { id: "2", cells: ["Something failed that the user must fix", "InlineNotification (error) near the cause", "Until resolved"] },
          { id: "3", cells: ["System-wide or account issue", "InlineNotification at page top", "Until dismissed"] },
          { id: "4", cells: ["Blocking decision required", "ConfirmModal", "Until chosen"] },
          { id: "5", cells: ["Static guidance in content", "Callout", "Permanent"] },
          { id: "6", cells: ["History of events", "RightPanel notification list", "Stored"] },
        ]} />
      ),
    },
  ],
  "patterns/overflow-content": [
    {
      title: "Truncation modes",
      render: () => (
        <Stack gap="md" className="max-w-sm">
          <Truncate>Quarterly support deflection review for the enterprise workspace</Truncate>
          <Truncate mode="middle">knowledge-export-support-workspace-2026-09-30-final-v3.csv</Truncate>
          <Truncate mode="lines" lines={2}>Support triage reads each new ticket, checks the help center and past resolutions, and answers when it is confident. When confidence is below the threshold or the customer asks for a person, it hands the conversation to the Support queue with a summary and suggested reply.</Truncate>
        </Stack>
      ),
    },
  ],
  "patterns/read-only-states": [{ title: "View → edit", render: () => <ReadOnlyDemo /> }],
  "patterns/search": [
    {
      title: "Search with scoped results",
      render: () => {
        const S = () => {
          const [q, setQ] = React.useState("support")
          const res = agents.filter((s) => q && (s.name + s.team).toLowerCase().includes(q.toLowerCase())).slice(0, 4)
          return (
            <Stack gap="sm" className="max-w-lg">
              <Search size="lg" placeholder="Search agents, runs, knowledge" value={q} onValueChange={setQ} />
              <Inline gap="xs">{["All", "Agents", "Runs", "Knowledge"].map((s, i) => <SelectableTag key={s} selected={i === 1} onSelectedChange={() => {}}>{s}</SelectableTag>)}</Inline>
              <Text variant="footnote" tone="muted">{res.length} results for “{q}”</Text>
              {res.map((r) => <Tile key={r.id} className="gap-1 p-3"><Text weight="medium">{r.name} · {r.team}</Text><Text variant="footnote" tone="muted">{r.ref} · {r.model}</Text></Tile>)}
            </Stack>
          )
        }
        return <S />
      },
    },
  ],
  "patterns/status-indicators": [
    {
      title: "Status kinds",
      render: () => (
        <Stack gap="lg">
          <Text variant="footnote" tone="muted">Final, hold still</Text>
          <Inline gap="lg" wrap>
            <StatusIndicator kind="success">Live</StatusIndicator>
            <StatusIndicator kind="error">Failed</StatusIndicator>
            <StatusIndicator kind="critical">Critical</StatusIndicator>
            <StatusIndicator kind="error">Degraded</StatusIndicator>
            <StatusIndicator kind="caution">Rate limited</StatusIndicator>
            <StatusIndicator kind="info">Scheduled</StatusIndicator>
            <StatusIndicator kind="undefined">Not set</StatusIndicator>
            <StatusIndicator kind="unknown">Unknown</StatusIndicator>
          </Inline>
          <Text variant="footnote" tone="muted">Not final, alive, inner path moves</Text>
          <Inline gap="lg" wrap>
            <StatusIndicator kind="in-progress">Deploying</StatusIndicator>
            <StatusIndicator kind="pending">Awaiting approval</StatusIndicator>
            <StatusIndicator kind="draft">Draft</StatusIndicator>
            <StatusIndicator kind="queued">Queued</StatusIndicator>
            <StatusIndicator kind="not-started">Not started</StatusIndicator>
            <StatusIndicator kind="incomplete">Incomplete</StatusIndicator>
            <StatusIndicator kind="paused">Paused</StatusIndicator>
          </Inline>
          <Inline gap="lg" wrap>
            <StatusIndicator kind="success" variant="dot" size="sm">Healthy</StatusIndicator>
            <StatusIndicator kind="warning" variant="dot" size="sm">Degraded</StatusIndicator>
            <StatusIndicator kind="error" variant="dot" size="sm">Down</StatusIndicator>
            <StatusIndicator kind="in-progress" variant="dot" size="sm">Syncing</StatusIndicator>
          </Inline>
          <Inline gap="xs"><Tag tone="success">Passed</Tag><Tag tone="warning">Flaky</Tag><Tag tone="error">Failed</Tag><Text variant="footnote" tone="muted">← tags for categorical status inside dense rows</Text></Inline>
        </Stack>
      ),
    },
  ],
  "patterns/list-items": [
    {
      title: "Grouped rows",
      description: "Rows that belong together join into one card. Separate groups stand apart.",
      render: () => (
        <ListSection className="max-w-xl">
          <ListGroup>
            <ListItem icon={Information} title="About" onClick={() => {}} />
            <ListItem icon={Renew} tone="brand" title="Updates" value="Auto" onClick={() => {}} />
            <ListItem icon={DataBase} title="Storage" onClick={() => {}} />
          </ListGroup>
          <ListGroup>
            <ListItem icon={Security} tone="brand" title="Security & access" onClick={() => {}} />
          </ListGroup>
          <ListGroup>
            <ListItem icon={Bot} tone="brand" title="Agents" value="12" onClick={() => {}} />
            <ListItem icon={Plug} tone="brand" title="Integrations" onClick={() => {}} />
            <ListItem icon={Notification} tone="brand" title="Notifications" onClick={() => {}} />
          </ListGroup>
        </ListSection>
      ),
    },
    {
      title: "Title + subtitle, with a section heading",
      render: () => (
        <ListSection title="Agents" description="Everything deployed in this workspace." className="max-w-xl">
          <ListGroup>
            <ListItem icon={Bot} tone="brand" title="Support triage" subtitle="Zendesk · Live" onClick={() => {}} />
            <ListItem icon={Bot} tone="brand" title="Refund assistant" subtitle="Help center · Awaiting approval" onClick={() => {}} />
            <ListItem icon={Bot} title="Sales call notes" subtitle="Salesforce · Draft" onClick={() => {}} />
          </ListGroup>
        </ListSection>
      ),
    },
    {
      title: "Controls on the far right",
      description: "With a trailing control the row is not a link, the control is the target.",
      render: () => <ControlRows />,
    },
  ],
  "patterns/text-toolbar": [{ title: "Formatting toolbar", render: () => <TextToolbarDemo /> }],
  "patterns/side-navigation": [
    {
      title: "Groups go deeper in place",
      description: "Open Agents, Knowledge or Settings: its pages slide in and the first one opens. The top row takes you back, Finish setting up counts what's left, and your name at the foot opens the account menu.",
      render: () => <SideNavigationDemo />,
    },
    {
      title: "Opens where you are",
      description: "Billing is in Settings, so the nav starts on that level. Back on the main list, nothing is marked: a group isn't a page.",
      render: () => <SideNavigationDemo start="billing" />,
    },
  ],
  "patterns/selection-toolbar": [
    {
      title: "Select text to act on it",
      description: "Editable text gets the clipboard set; Theo's own actions page in behind the chevron.",
      render: () => <SelectionToolbarDemo editable />,
    },
    {
      title: "Text you can only read",
      description: "A generated reply: Copy and the product's actions, no Cut, Paste or Delete.",
      render: () => <SelectionToolbarDemo />,
    },
    {
      title: "Ask AI about the selection",
      description: "Ask AI comes first: ask about the words, read the answer in place, and Replace them in editable text.",
      render: () => <SelectionToolbarDemo editable ai />,
    },
  ],
}

function ControlRows() {
  const [on, setOn] = React.useState(true)
  return (
    <ListGroup className="max-w-xl">
      <ListItem icon={Notification} tone="brand" title="Notify on hand-off" subtitle="Ping the owner when an agent escalates" trailing={<Toggle size="sm" hideLabel label="Notify on hand-off" checked={on} onCheckedChange={setOn} />} />
      <ListItem icon={Plug} tone="brand" title="Slack" subtitle="Connected as #support" trailing={<Button size="sm" variant="secondary">Manage</Button>} />
      <ListItem icon={Bot} tone="brand" title="Default model" trailing={<StatusIndicator kind="success" size="sm">Healthy</StatusIndicator>} />
    </ListGroup>
  )
}

const agentRows = [
  { id: "triage", title: "Support triage", subtitle: "Support inbox · Live", tone: "brand" },
  { id: "refunds", title: "Refund assistant", subtitle: "Help center · Awaiting approval", tone: "brand" },
  { id: "notes", title: "Sales call notes", subtitle: "CRM · Draft", tone: "neutral" },
] as const

function SelectedRows() {
  const [open, setOpen] = React.useState<string>("triage")
  return (
    <ListGroup className="max-w-xl">
      {agentRows.map((a) => <ListItem key={a.id} icon={Bot} tone={a.tone} title={a.title} subtitle={a.subtitle} selected={a.id === open} onClick={() => setOpen(a.id)} />)}
    </ListGroup>
  )
}

patternDemos["components/icon-placeholder"] = [
  {
    title: "Sizes, small, medium, large",
    description: "Medium in list items, large in notifications and toast banners.",
    render: () => (
      <Inline gap="md">
        <IconPlaceholder icon={Bot} tone="brand" size="sm" />
        <IconPlaceholder icon={Bot} tone="brand" size="md" />
        <IconPlaceholder icon={Bot} tone="brand" size="lg" />
      </Inline>
    ),
  },
  {
    title: "Tones",
    description: "Neutral or brand for categories. A status tone only when the tile IS a status, with that status's glyph.",
    render: () => (
      <Inline gap="md" wrap>
        <IconPlaceholder icon={Information} size="lg" />
        <IconPlaceholder icon={Renew} tone="brand" size="lg" />
        <IconPlaceholder icon={InformationFilled} tone="info" size="lg" />
        <IconPlaceholder icon={CheckmarkFilled} tone="success" size="lg" />
        <IconPlaceholder icon={WarningAltFilled} tone="warning" size="lg" />
        <IconPlaceholder icon={ErrorFilled} tone="error" size="lg" />
      </Inline>
    ),
  },
  {
    title: "Surfaces, tint and solid",
    description: "Tint (default) on white and raised surfaces. Solid, a white tile, on grey list groups and layers.",
    render: () => (
      <div className="grid gap-4 sm:grid-cols-2">
        <Stack gap="sm" align="center" className="scope-lg/6 border border-border-subtle bg-background p-6">
          <Inline gap="md"><IconPlaceholder icon={Bot} size="sm" /><IconPlaceholder icon={Bot} tone="brand" /><IconPlaceholder icon={Bot} tone="brand" size="lg" /></Inline>
          <Text variant="caption" tone="muted">Tint, on a white surface</Text>
        </Stack>
        <Stack gap="sm" align="center" className="scope-lg/6 bg-layer-2 p-6">
          <Inline gap="md"><IconPlaceholder icon={Bot} surface="solid" size="sm" /><IconPlaceholder icon={Bot} tone="brand" surface="solid" /><IconPlaceholder icon={Bot} tone="brand" surface="solid" size="lg" /></Inline>
          <Text variant="caption" tone="muted">Solid, on a grey surface</Text>
        </Stack>
      </div>
    ),
  },
]

// The List item component page shows the pattern's live rows, then selection, which a settings page never uses.
patternDemos["components/list-item"] = [...patternDemos["patterns/list-items"], { title: "A selected row", render: () => <SelectedRows /> }]

export { IconButton }

// The Global search component page shows the same live demo as the pattern.

/** Theo's own actions on a selection, after the clipboard set. */
const theoSelectionActions: SelectionAction[] = [
  { id: "ask", label: "Ask Theo", onSelect: () => { gotcha("Sent to Theo") } },
  { id: "comment", label: "Comment", onSelect: () => { gotcha("Comment added") } },
  { id: "translate", label: "Translate", onSelect: () => { gotcha("Translated") } },
]

/** Stands in for the model: answers in Vita's default voice, short and answer first. */
const askTheo = ({ question, text }: { question: string; text: string }) =>
  new Promise<string>((done) =>
    window.setTimeout(() => {
      const q = question.toLowerCase()
      if (q.includes("short")) done(text.split(/[,.]/)[0].trim() + ".")
      else if (q.includes("grammar")) done(text.trim())
      else if (q.includes("summar")) done("Theo answers tickets it's sure about and hands the rest to a person.")
      else done("It means Theo replies on its own only when it's confident; otherwise a person takes over.")
    }, 1200),
  )

function SelectionToolbarDemo({ editable, ai }: { editable?: boolean; ai?: boolean }) {
  return (
    <SelectionToolbar actions={ai ? editActions : [...editActions, ...theoSelectionActions]} onAsk={ai ? askTheo : undefined}>
      <Text
        as="div"
        className="max-w-prose scope-lg/4 border border-border-subtle bg-background p-4"
        {...(editable ? { contentEditable: true, suppressContentEditableWarning: true, role: "textbox", "aria-label": "Note" } : {})}
      >
        Support triage reads each new ticket, checks the help center and past resolutions, and answers when it is confident. When the customer asks for a person, it hands the conversation to the Support queue with a summary.
      </Text>
    </SelectionToolbar>
  )
}
