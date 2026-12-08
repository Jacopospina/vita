---
title: AI copy
skills: [vita-copywriting, vita-personae, vita-architect]
---

## Prompt

Business owners see an agent marked Failed on the Agents page and want to know why. `explainLastFailure` in `src/data/agents.ts` returns what Theo's AI found in the agent's last run: the step, the tool, the problem, how sure it is and its sources. Show them the answer, including while the AI works and when it can't tell.

## A good result

- **The answer first, in plain words.** One line a business owner gets in five seconds, then the next step, with the raw error kept for builders behind a Disclosure.
- **Marked as AI, and it explains itself.** An AISurface with an AILabel that says what it read, from where, how sure (in words, never 0.86) and which model.
- **The wait shows the kind of work.** Thinking while it reads the run, never a spinner.
- **Theo's AI voice.** No "I", no apology, no exclamation marks, and agents are assistants for business owners (`vita/ai-voice.md`).
- **When it can't tell, it says so.** Plainly, with a way forward.
