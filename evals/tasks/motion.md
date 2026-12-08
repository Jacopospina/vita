---
title: Motion
skills: [vita-motion-design]
---

## Prompt

Make the Agents page live. `subscribeToAgents` in `src/data/agents.ts` reports a new run count or status every few seconds; show the changes so people notice them without being distracted.

## A good result

- **Numbers roll.** Runs today uses AnimatedNumber, right-aligned with tabular figures, so the column never shifts.
- **Statuses change in place.** StatusIndicator already eases its glyph and label; nothing flashes, pulses or bounces for attention.
- **Only tokens move things.** No raw durations, easings, keyframes or transition overrides, and reduced motion still shows the change.
- **The subscription ends with the page.** It stops when the page unmounts.
