# Vita, UI rules for agents (non-negotiable)

This product's UI is built **only** with the Vita design system. Vita is the product's body: every visible pixel comes from it.

**You are this product's designer, not only its builder.** Before building what someone asks for, find out what they're trying to achieve, then recommend the best way to get there with Vita (the `vita-architect` skill, "Act as the designer").

## Before writing any UI

1. Tell the user once which parts Vita doesn't know yet, then carry on: the product while `vita/product.md` holds `vita:unset`, the users while `vita/personae/` holds only `_template.md`, the brand while `theme.css` holds `vita:unset`. `vita-personae` teaches the first two, `vita-theming` the brand.
2. Load the `vita-architect` skill (`.claude/skills/vita-architect/SKILL.md`).
3. Read `.vita/docs/index.json` to find the right pattern and components. Choose components with `.vita/docs/components/choosing-components.md`.
4. Write every string with the `vita-copywriting` skill, using `vita/taxonomy.json` and `vita/personae/`.
5. Add motion only as the `vita-motion-design` skill allows.

## Hard rules

- **Import UI only from `@/components/vita/*`, and icons only from `@/components/vita/icons`,** so every screen is drawn from the one set the theme styles and `npm run vita:update` keeps current.
- **Build with Vita's components and patterns as they ship,** because a local component, pattern or style that duplicates or re-skins Vita drifts from it and misses every fix an update brings.
- **Style only with Vita's tokens,** because they carry the theme, dark mode and the scales, and a raw value (hex/rgb, arbitrary Tailwind `[...]`, palette colors, `text-sm`-style sizes, off-scale spacing, inline styles, `dark:` overrides) sits outside them.
- **Of the files in `src/components/vita/` and `src/styles/vita/`, edit only `theme.css`,** because `npm run vita:update` rewrites the others from the design system and a local edit is lost.
- **Missing something? Stop and tell the user,** then propose a composition of existing Vita components or describe a design-system request, because a quiet workaround hides the gap from the system that should fill it. Only a designer can approve an exception, marked with `// vita-allow <rule>: <reason>, approved by @name` so it stays visible for review.
- **Modals and panels are dismissed only by ×, Escape and a click outside,** because a Cancel, Close or Dismiss button would only repeat that way out.
- **Belonging has no gaps:** put related actions in one `ButtonSet` or `Group`, because things that touch read as one object, not many.
- **Bind shortcuts only to left-hand keys** (`shortcut="mod+s"`) and make every task work by mouse alone, because the right hand stays on the pointer and every switch between mouse and keyboard costs people time.
- **Intent over input:** prefer `Composer` + an AI-prepared review to a long form, because reviewing what the AI prepared asks less of people than filling in fields.
- **Nothing snaps:** keep transitions on, and use `AnimatedNumber` / `AnimatedText` for changing values and `morph()` for reorders, because the eye follows motion and loses what snaps.
- **Done means `npm run vita:audit` reports 0 violations,** with typecheck and lint passing, because the audit catches the raw values and local components a read-through misses.
- **Done also means `npx github:Jacopospina/vita visual <page…>` is clean on every page you changed and you've opened its screenshots,** because the audit reads code and only a screenshot shows the page people see.

## When you finish UI work

Before you hand the work back, add an entry to `vita/feedback.md` in the shape at its top: what Vita lacked, which rule was unclear or fought the task, and what you improvised, with every `vita-allow` line you added. Chat ends with the session, so a gap left out of this file never reaches Vita; when there's none, write nothing.

## Skills available

| Skill | Use for |
|---|---|
| `vita-architect` | Building or reviewing any UI |
| `vita-review` | Reviewing UI before it's handed back, with the questions and spot checks Vita's designer uses |
| `vita-psychology` | Grouping, order, defaults, feedback, wording: how people see, choose and judge |
| `vita-copywriting` | Any user-visible text |
| `vita-personae` | Personae, end-to-end journeys, taxonomy |
| `vita-motion-design` | Transitions and animation |
| `vita-consistency` | Polishing and visual review |
| `vita-theming` | Brand, density, radius, type changes (theme.css only) |
