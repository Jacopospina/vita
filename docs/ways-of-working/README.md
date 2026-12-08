# Ways of working

Vita is designed by Jacopo and built by agents. Everything an agent needs is in this repo, so every session starts from the docs, never from memory.

## Roles

- **Jacopo leads.** How he sets and reviews the work is in [Leading the work](leading.md).
- **An agent builds.** One brief, one branch, one PR.
- **A fresh agent reviews.** It starts with no memory of the build, so it reads the work as the next reader will.

## How we build

> [!IMPORTANT] Less, but better. Every part has a reason to exist.

- **One meaning, one place.** A fact, rule, token or component exists once, and everything else points to it.
- **Nothing snaps.** Every change on screen moves, so the eye can follow it (principle 4 in `docs/identity/principles.md`).
- **The system says no.** A written decision beats any opinion, Jacopo's included, until it's superseded on purpose (`docs/decisions/how-we-decide.md`).
- **Rules become checks.** A rule that matters fails `pnpm check`, so nobody has to remember it.
- **Vision first, code follows.** The look and the experience are set first, and the engineering serves them. If the code can't, ask Jacopo; never bend the design to suit the code.
- **Start from the real world.** Design from the best real-world metaphor, never from another app: Sofia is water, the weather is daylight, and glass frosts the higher it floats (`docs/decisions/`).

## Starting a piece

- **Every piece starts from a brief.** The branch's first commit saves Jacopo's brief as `docs/briefs/<slug>.md`: his words, shaped to [How we write](writing.md) so it passes the checks.
- **The time limit sets the scope.** When time runs out, stop, and say in the PR summary what's left.
- **Out of scope stays untouched.** If the work needs it anyway, ask.
- **When unsure, ask first.** Never assume what Jacopo wants: put every question in one message and wait. Add his answers to the brief.

## Finishing a piece

A piece is done when all three hold:

1. **Checks pass.** `pnpm check` is green.
2. **It runs.** You've seen it working in the browser preview, at desktop and phone width.
3. **The docs moved with it.** Docs, demos and decision records change in the same PR.

Then commit, push and open the PR without asking. Jacopo reviews from its summary, so write it for him in three parts:

- **Summary.** What changed and why, one bold-led bullet each.
- **Checked.** What ran, and what you saw running.
- **For Jacopo.** What he must decide, and anything weighty, like a new token, a superseded decision or a rename. Leave it out when there's nothing.

## Reviewing

Once the PR is open, the agent that built it starts a fresh one to review it.

- **Start fresh.** Read the brief, these docs and the PR, and nothing from the build.
- **Ask Jacopo's questions.** Review every screen the PR changes with the `vita-review` skill (`skills/vita-review/SKILL.md`), docs pages included.
- **Fix what you're sure of.** Commit the fixes to the same branch.
- **Flag the rest.** Add it under For Jacopo in the PR summary.
- **Close the brief.** Your last commit deletes it; the PR keeps it.
