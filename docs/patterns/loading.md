---
title: Loading
summary: Orchestrating loading across a page, progressive, region by region, without layout shift and without loaders everywhere.
status: stable
use_when:
  - Any view that fetches data
avoid_when:
  - Blocking the whole page for partial data → skeletons only in the regions still loading
related: [thinking, inline-loading, progress-bar, empty-states, app-loading]
---

## The timeline

| Elapsed | Show |
|---|---|
| 0–300ms | Nothing; the region keeps its space unseen |
| 300ms–2s | Skeletons in the regions that are loading; `Thinking` for regions without a known layout |
| 2–10s | Skeleton + a short status line if it's unusual ("Crunching 12 months of data…") |
| > 10s or measurable | `ProgressBar` with time remaining; let the user leave and notify on completion |

## Rules

1. **Shell first:** header, nav and page header render immediately. Only data regions skeleton.
2. **Regions load independently.** One slow widget doesn't block the page.
3. **Skeletons match the final layout exactly.** No layout shift when content arrives.
4. **Actions:** `Button loading` for submits, `InlineLoading` for background saves, optimistic UI for toggles (revert on error).
5. **Errors replace the skeleton** with an error `EmptyState` ("Try again") in that region only.
6. **Refreshing existing content** keeps the content visible with a subtle `InlineLoading` in the header, not skeletons.
7. **`Pending` runs the first two rows.** Give each region its own, so its Skeletons and then its content arrive in the page's choreography ([Motion](#/foundations/motion), Page loading); a wait past 2s still needs its status line or `ProgressBar`.
8. **Before the frame exists, one loader.** A product starting or an app opening has no frame to keep yet: it shows its name under a line, once, then arrives left to right ([App loading](#/patterns/app-loading)). It is the one place a whole-page loader is right.
9. **Words inside a line wait inline.** A name in a sentence, a button's label or a heading on its way is `<Skeleton inline shape="text" />`, a span on the text's middle, so the line keeps its height and its element.
10. **Known words are real text.** Labels, headings and fixed sentences render as themselves inside a placeholder; only data waits.
11. **A value that may come back empty shows nothing while it loads.** A count or a list that is often zero (a badge, Back to work) would leave a placeholder that then vanishes, the shift rule 3 forbids.
12. **A new page waits for its own placeholders.** On a page change, a page that still shows them waits unseen and rises whole ([Motion](#/foundations/motion), Page transition).
