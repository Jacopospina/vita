---
title: Finish setting up Vita
summary: A local copy of Vita gathers what the maker still has to teach it in one row at the top of the docs menu, and stops offering Installation once it's installed.
status: accepted
date: 2026-12-08
decided_by: Jacopo
related: [content, theming, installation, skills]
---

## Decision

- **Three parts count.** Your product, your users and your brand, taught in `vita/product.md`, `vita/personae/` and `theme.css`. A part counts as taught once it's filled in, with no `vita:unset` line left.
- **One row gathers them.** "Finish setting up Vita" sits alone at the top of the docs menu, with no icon and a red count of what's left before its ›, as in a phone's settings. It opens those parts in place, and leaves once all three are taught.
- **Each part has its own page.** It says what Vita learns and how, so the menu stays on what's left. Once taught, it shows what Vita learned: the product, each persona, the brand's knobs.
- **Notes hand over the words.** Every setup note has Copy prompt, which copies what to ask an agent and says "Copied" in its button.
- **Agents say it too.** Before writing UI, an agent tells the maker which parts it doesn't know yet, and the skill that teaches each.
- **Installing closes the way in.** Once a `vita/` folder exists, Installation leaves the docs menu, the header and the About page. Start making opens the docs instead.
- **The published site keeps Installation.** It has no maker of its own, so it never shows the row.

## Why

- **Setup was scattered.** Two pages carried a Setup pill in the menu, and your product and brand had none.
- **Installing happens once.** An installed copy has no use for Installation.

## Rejected, avoid

- **A list on the homepage.** The homepage shows what Vita makes; what's left belongs beside the docs that teach it.
- **A pill in the header.** It would sit on every page for a job done once.
- **Pills beside each page alone.** Nothing sums up what's left.
- **Parts that open the page that teaches them.** The menu jumped to that page's section, away from what's left.
- **Your AI's voice as a part.** Vita's default voice holds until the maker sets one.
- **Hiding all of Getting started.** The CLI, skills and registry pages stay useful after installing.
