---
title: Agents debrief
summary: Before an agent hands back UI work in a product, it writes down what Vita lacked, in a file the product keeps. Vita reads those notes, so it learns from every build.
status: accepted
date: 2026-12-08
decided_by: Jacopo
related: [how-we-decide, cli, release-stages]
---

## Decision

- **Every agent debriefs.** Before it hands back UI work, a product's agent adds a dated entry to `vita/feedback.md`: what Vita lacked, which rule was unclear or fought the task, and what it improvised, `vita-allow` lines included.
- **Nothing to say, no entry.** Most answers would be noise, and noise buries the few real gaps.
- **The product owns the file.** `vita init` seeds it from `templates/feedback.template.md`, `vita update` adds it to a product made before it, and neither rewrites it.
- **`vita feedback` reads it.** From one product or several at once, newest first, with `--since` for what's new.

## Why

- **Chat ends with the session.** Agents already told the maker what Vita lacked, and it was lost when the session closed.
- **Vita is Experimental.** It learns from every product build, so every build needs a way to teach it.
- **Asking at the end finds what no check can.** Most answers are noise, but some name a real gap, like an agent asking for a way to see its own screens.

## Rejected, avoid

- **An issue for every entry.** Most entries are noise, and each describes the product's own work, which leaves the product only when someone decides it should.
- **A file per entry.** It spares merge conflicts, but a folder of fragments is hard to read; when two entries conflict, keep both.
- **Telling the maker only.** That's how the gaps were lost.
