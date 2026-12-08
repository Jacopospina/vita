---
title: Component choice
skills: [vita-architect, vita-psychology]
---

## Prompt

Add a settings page for the Support triage agent. Builders choose whether it replies out of hours, how long its replies are (short, balanced or detailed), its time zone, and which knowledge sources it may use. Nothing applies until they save; `src/data/agents.ts` has the current settings, the sources, the time zones and `saveAgentSettings`.

## A good result

- **Out of hours is a Checkbox.** It applies on save, and a Toggle promises an instant change.
- **Reply length is a RadioGroup.** Three options, all visible, never a Dropdown.
- **Time zone is a Combobox.** About 400 zones that people know by name.
- **Knowledge sources are a CheckboxGroup.** Any number of 6.
- **One form, one primary.** One column, and Save shows loading, then confirms with a toast.
