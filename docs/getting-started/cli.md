---
title: CLI
summary: One command line to install Vita, add components, stay up to date, audit any repo and see its pages.
status: stable
related: [installation, registry, skills]
---

## Commands

| Command | Does |
|---|---|
| `vita init` | Full install: components, styles, docs, skills, audit, hook and product templates |
| `vita add <component…>` | Adds components and the internal pieces they depend on |
| `vita update` | Refreshes system files; never touches your `theme.css` or `vita/` product files |
| `vita audit` | Runs the design-system audit on your code |
| `vita visual [url] [page…]` | Opens your running app's pages at desktop and phone width, saves screenshots and checks layout and accessibility |
| `vita list` | Lists every component you can add |
| `vita feedback` | Shows what your agents noted Vita lacked, newest first, here or in the folders you name; `--since=YYYY-MM-DD` shows only what's new |

Run any of them with `npx github:Jacopospina/vita <command>`.

## Rules

- **Update often.** `vita update` brings every fix and component to your product; your theme and product files are never overwritten.
- **Audit in CI.** `npm run vita:audit` fails the build on raw colours, off-scale spacing, local components and other deviations.
- **Exceptions need a reason.** `// vita-allow <rule>: <why>, approved by @<owner>` on the line, or the audit fails.

## See your pages

`vita visual` opens your running app in a real browser, so an agent sees what it built before anyone reviews it. Every page is checked at desktop (1440 × 900) and phone (390 × 844) width.

- **Name the server and the pages.** `vita visual http://localhost:5173 / /settings`, or list them once in `vita.config.json` as `"visual": { "url": "http://localhost:5173", "pages": ["/", "/settings"] }` and run `vita visual`.
- **Or let it start your app.** With no server named or set, it runs your `dev` script for the check, then stops it, and checks `/` unless you name pages.
- **Open the screenshots.** One per page and width lands in `.vita/visual/`, which git ignores, and each run replaces the last.
- **Fix what it prints.** An uncaught error, a page taller or wider than the window, an element still gliding after load, a serious accessibility issue or an error page fails the run with exit code 1.
- **The first run says what's missing.** It drives the browser you have installed and prints the install command for anything it lacks.

## Working on Vita itself

- **`pnpm check`.** Types, lint, audit and tests.
- **`pnpm visual`.** Every page in a real browser: layout, accessibility and screenshots.
- **`pnpm exceptions`.** Every approved deviation, with its age.
- **`pnpm changelog` · `pnpm release <major|minor|patch>`.** The changelog and versioned releases.
