# Product screenshots: an agent sees its own pages

Jacopo's ask, after an internal talk on running agents: "action all recommendations form the talk pls", following "see how we can improve Vita design system accordingly". Interviewed after their tasks, the talk's agents asked for quick screenshot tooling, and building it was one of the talk's next steps.

- **Problem.** Vita checks its own pages in a real browser with `pnpm visual`, but a product's agent has only the audit, which reads code. An agent that sees its work catches what a static audit can't.
- **The command.** `vita visual` takes the product's running dev server and the pages to check, as arguments or as a list in the product's Vita config.
- **The checks.** Each page gets a screenshot at desktop and phone width and the layout and accessibility checks of `scripts/visual.mjs`, reused rather than copied.
- **The output.** Screenshots go to a gitignored folder the agent can open; problems are printed, and any problem exits with code 1.
- **The browser.** If it's missing, the command says how to install it.
- **The docs.** The CLI page documents the command, and the definition of done in `templates/AGENTS.consumer.md` gains one line.
- **Time limit.** Not set.
- **Out of scope.** Not set.
