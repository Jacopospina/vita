# Agents debrief when they finish

> "See how we can improve Vita design system accordingly." Jacopo, after an internal talk on running agents.

- **Problem.** What a product's agent learns about Vita's gaps stays in chat, so it's lost when the session ends. Vita is Experimental, so it needs to learn from every product build.
- **The talk.** Interview every agent when it finishes: most answers are noise, but some surface real gaps, like an agent asking for screenshot tooling. Anything that lives only in an agent's head, not in a file, is lost.
- **The debrief.** When an agent finishes UI work in a product, it adds one dated entry to `vita/feedback.md` with three short fields: what Vita lacked, which rule was unclear or fought the task, and what it improvised, `vita-allow` lines included. It writes nothing when there's nothing.
- **Where it's asked.** A step in the consumer rules, `templates/AGENTS.consumer.md`, and `vita init` seeds the file.
- **Reading it.** A way for Jacopo to read the entries, like a `vita feedback` command or a page on collecting them upstream.
- **Time limit.** Not given.
- **Out of scope.** The rest of `templates/AGENTS.consumer.md`: open PRs change it too.

## For Jacopo

- **Issues.** Should each entry also open an issue on Vita's repository automatically?
