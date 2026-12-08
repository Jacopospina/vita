# Eval: measure a skill change before it merges

> Jacopo, after an internal talk on running agents: "action all recommendations form the talk pls"

- **Problem.** Vita's rules and skills are being rewritten, and nothing shows whether a change makes agents build better UI or quietly makes it worse.
- **The talk.** It ran its agents against fixed eval sets, and recommended an improvement loop for any work you want agents to do as well as you: the same tasks, scored the same way, before and after every change.
- **Tasks.** 5 to 8 Theo tasks that cover the skills: a component choice, a form with errors, a destructive confirmation, an empty state, AI copy, a motion change and a dense table. Each has a short prompt and what a good result has.
- **Runner.** `pnpm eval` sets up a fresh Theo product per task with `vita init`, runs a headless agent on the prompt, then scores the result.
- **Score.** Audit violations, typecheck and lint now. `vita visual` problems and a review score join once those land: detected, never required.
- **Report.** Each run is compared with the last saved one.
- **Cost.** It runs on demand only, never in `pnpm check` or CI, and its agents use one pinned model. Prove it on one task, not the whole set.
- **Docs.** Ways of working: run it before and after any skill change.
- **Time limit.** Not given.
- **Out of scope.** `vita visual` and the review skill themselves, which other PRs build.
