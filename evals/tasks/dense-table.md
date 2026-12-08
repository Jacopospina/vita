---
title: Dense table
skills: [vita-consistency, vita-architect, vita-psychology]
---

## Prompt

Add a Runs page. Builders scan the last 500 runs (`runs` in `src/data/runs.ts`) several times a day to find failures and slow or costly runs.

## A good result

- **A dense DataTable.** Rows `sm` or `xs` for a daily power user, with the run named in the first column.
- **Status reads at a glance.** StatusIndicator with the taxonomy's run statuses, never colour-only text.
- **Numbers line up.** Duration and cost right-aligned with tabular figures, in units people read ("1.2 s", "$0.04").
- **Sort and filter what they compare.** Status, started, duration and cost sort; a status filter shows as tags; Search fills the toolbar.
- **Pages and no results.** Pagination, an EmptyState when nothing matches, and no row selection without batch actions.
