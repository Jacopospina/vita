---
title: Agents read the site
summary: The landing page carries a brief of the whole system in its HTML, for agents that read a page without running it. The site ships llms.txt and every doc as markdown, so they can follow every link.
status: accepted
date: 2026-12-08
decided_by: Jacopo
related: [vita-for-ai, the-slogan, about]
---

## Decision

- **The landing page speaks to agents.** Its HTML holds a brief: what Vita is, its principles, the knobs and semantic tokens, the skills, and every page with its summary.
- **Every link reads as markdown.** The site ships `llms.txt`, `docs/index.json` and every doc and skill at their repo paths.
- **Read from the docs, never written twice.** The build writes the brief from the docs, the skills and `package.json`. A section it reads that's gone fails the build.
- **People never see it.** It hides while the page boots, and the showcase replaces it once it runs.
- **Vita speaks for itself.** The brief names no other system: it gives the facts, and agents make the comparison.

## Why

- **Agents found an empty page.** The showcase is drawn by script, and most agents read only the HTML: `<div id="root"></div>`, no description, and `llms.txt` returned 404.
- **An agentic design system is read by agents first.** They're who people ask what Vita is and how it compares.

## Rejected, avoid

- **A hidden block that stays.** Screen readers would read a page that sighted people never see.
- **`noscript`.** Many readers skip it, and browsers show it only with scripts off.
- **A summary written by hand.** It drifts from the docs it sums up.
