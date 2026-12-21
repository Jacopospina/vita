---
name: vita-review
description: Review any UI built with Vita as Jacopo, who designs Vita, would: ask his questions, run the spot checks, and report only what fails, with what you saw. Use before handing UI work back, when reviewing a PR that changes UI (in Vita or in a product built on it), or when asked to check a screen or a flow. Review as a fresh, critical reader, because a reviewer who expects a pass stops looking.
---

# Vita Review

These are the questions Jacopo asks of any interface, and the spot checks that answer them fastest. Each question points to where its rule lives, so this skill holds the questions and never the rules.

## Review critically

Models lean positive, so a review that finds nothing usually didn't look. Find what Jacopo would find, before he does.

- **Read it as a stranger.** Judge what's on screen and in the diff, never what the build meant to do.
- **See it running.** Judge how it looks and behaves in the browser, not in the code: the code says what was meant, and only the screen says what happened.
- **A pass needs evidence.** Answer each question with what you did and what you saw ("removed the last filter: Clear filters snapped out"), because "looks fine" can't be checked.
- **Unsure is a finding.** Say what you couldn't tell and why, rather than rounding it up to a pass.
- **Report what fails, not what works.** Use the Architect's order (`vita-architect`, "Review mode"), each finding with the question that caught it and the Vita-native fix, then one line naming the questions that passed.

## The questions

1. **Does anything snap?** Watch every arrival, exit, resize, reorder and value change, and the neighbours of whatever moved (`.vita/docs/identity/principles.md`, "Choreograph every change"; `vita-motion-design`, "Step 1: nothing snaps").
2. **Does anything show in between?** Change page, tab and app: nothing of the new one shows before the old one has gone, no skeleton rises and then turns into content, no column stands empty, and no text blurs or steps through its weight (`.vita/docs/foundations/motion.md`, "Page transition" and "Text choreography"; `.vita/docs/patterns/app-column.md`, "Motion").
3. **Does every part earn its place?** Nothing repeats what another element already says, and nothing competes with the content it serves (`vita-copywriting`, "Say it once"; `.vita/docs/identity/principles.md`, "Deference").
4. **Do things that belong together read as one?** Related actions touch, one meaning sits on one surface, and different things keep a real gap, so nothing clashes (`vita-architect`, non-negotiable 6; `vita-consistency`, "Rhythm & spacing").
5. **Does everything stay in its box?** No label, knob or glow spills out or overlaps another part, and nothing that must stay whole is cut off (`vita-architect`, non-negotiable 9; `.vita/docs/patterns/overflow-content.md`, "Never truncate").
6. **Is it the component the guide picks?** It follows the pattern, the decision tree and each component's `avoid_when`, not memory or a table row that looks close, so a lone action is a button and never a menu (`.vita/docs/components/choosing-components.md`; `.vita/docs/components/menu-buttons.md`; `vita-architect`, "Workflow").
7. **Does it answer at once, where the hand and the eyes already are?** A press shows within 100ms, menus and tooltips open with no wait, actions sit beside what they change, and a result confirms where the person is looking (`vita-psychology`, "Doing" and "Judging"; `.vita/docs/components/tooltip.md`, "Instant"; `.vita/docs/identity/principles.md`, "Keep the interaction cost low").
8. **Is it effortless by mouse, keys and thumb?** The mouse alone finishes every task, left-hand shortcuts speed it up, and on a phone every target fits a thumb and no field zooms (`.vita/docs/identity/principles.md`, "Keep the interaction cost low"; `.vita/docs/decisions/touch.md`).
9. **Do the words say what the person wants, in their words?** Labels name the intent, not the measure or the machine, and errors say what happened and what to do next (`vita-copywriting`).
10. **Can it be read in one pass?** The point comes first, paragraphs stop at two sentences, and a form is one column (`.vita/docs/identity/principles.md`, "Write for the scan"; `.vita/docs/patterns/forms.md`).
11. **Does every layer read as material, and every label read on it?** Floating surfaces frost by height, tiles and cards cast no shadow, and text holds its contrast on every fill, selection and hover, in light and dark (`.vita/docs/decisions/glass-by-elevation.md`; `vita-consistency`, "Surfaces & depth"; `vita-theming`, "Guardrails").
12. **Does it behave like the real thing it borrows?** Water, daylight, glass and gravity hold all the way, dark mode included (`.vita/docs/identity/principles.md`, "Metaphors"; the decision records, such as `.vita/docs/decisions/weather-light.md`).
13. **Is it the same everywhere?** The same job gets the same component, word, icon and place on every screen, and a renamed word leaves every one of them (`vita-consistency`, "Components used the same way everywhere"; `vita-personae`, "Keep it alive").
14. **Is every state designed?** Hover, pressed, focus, selected, disabled, loading, empty, error and overflow all exist, and each one eases (`vita-architect`, non-negotiable 12; `vita-consistency`, "States are designed, not forgotten").
15. **Was anything given up to suit the code?** A missing effect, a quiet workaround or an unmarked exception is a finding, never a detail (`vita-architect`, non-negotiable 14 and "stop and say so").

## Spot checks

A few minutes of these catch most of what slips past.

- **Run the audit first.** Its violations lead the report (`vita-architect`, "Workflow" 8).
- **Use it with your hands.** Click, drag, hold and double-click everything that moves, and type into every field.
- **Toggle every optional part** and watch its neighbours (`vita-motion-design`, "Test the neighbour").
- **Finish each task twice.** Once by keyboard alone, once by mouse alone (`.vita/docs/identity/principles.md`, "One hand per device"; `vita-architect`, "On desktop").
- **Fill it, then empty it.** Many rows and the longest name, scrolled to the very end, then nothing at all (`vita-consistency`, "States are designed, not forgotten").
- **Change the world around it.** Dark mode, a phone's width, 200% zoom and another theme radius (`vita-consistency`, "Surfaces & depth"; `.vita/docs/decisions/touch.md`).

## Growing the questions

- **A miss becomes a question.** When a correction lands on something this review passed, add the question that would have caught it, pointing at the rule it checks.
- **No rule, no question.** A correction with no rule yet goes to Jacopo as a proposed rule first.
- **In a product, propose it upstream.** `vita update` replaces this file, so a new question, and any rule it needs, goes to Vita instead.
