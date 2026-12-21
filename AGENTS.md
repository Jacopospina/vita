# Start here

Read these before any work:

1. [Ways of working](docs/ways-of-working/README.md): roles, how we build, and how a piece starts and finishes.
2. [How we write](docs/ways-of-working/writing.md): docs, briefs, PR summaries, commits and comments.
3. [Leading the work](docs/ways-of-working/leading.md): how Jacopo sets and reviews the work.

## This project

**Vita is the first agentic design system:** made for AI products, and for the agents that build them. People and agents use it in product repos, so every change keeps it documented and enforced well enough that an agent makes designer-quality decisions on its own.

**Read before you change:**

- `docs/identity/about.md` for what Vita is, and `docs/identity/principles.md` before any design choice.
- `docs/decisions/` before changing anything a record covers.
- `docs/components/choosing-components.md` before picking a component.

**Commands** (Node 24 from `.nvmrc`, pnpm):

- `pnpm dev`: the docs and playground.
- `pnpm check`: types, lint, design-system audit, context and tests. Green before every PR.
- `pnpm llms`: rebuilds `docs/index.json` and `llms.txt` after a docs change.
- `pnpm visual`: every page in real Chrome (step 10 below); `--only <section/slug>` checks one.
- `pnpm eval`: agents build fixed Theo tasks with Vita's skills, then they're scored. Run it before and after any skill change; it spends tokens.

### Component or pattern?

- **Component:** one building block with one job (`registry/ui`, `docs/components`).
- **Pattern:** made of several Vita components arranged to do a task (`docs/patterns`, code in `registry/blocks` when shipped). See `docs/decisions/components-and-patterns.md`.

### When you add or change a component

1. **Source:** `src/registry/ui/<name>.tsx`.
   - Use tokens only.
   - Wrap Radix primitives, and never expose them.
   - Icons come from `@/registry/icons`.
   - Put a header comment stating what it's for and what to use instead.
2. **Docs:** `docs/components/<slug>.md` with frontmatter: `title`, `summary`, `status`, `import`, `use_when`, `avoid_when`, `related`. The body holds variants, opinions, accessibility and an example.
3. **Decision guide:** update `docs/components/choosing-components.md` if the component changes any choice.
4. **Demos:** add every variant and state to `src/playground/demos/*.tsx`. The first demo is the hero preview.
5. **Manifest:** `src/playground/manifest.ts`, with `added` set to today on a new page, so the docs nav marks it New for a month. Map the sources in `src/playground/sources.ts` if the slug ≠ the filename.
6. **Choreography check:** expressive arrivals (notifications, dialogs, field messages) obey *Motion → Gravity*. Nothing may mount, unmount or swap on a state change without a transition (see *Motion → State changes never snap*): `forceMount` + data-state for indicators, `SwapIcon` for glyphs, `useExit`/`FieldMessage` for leaving content, `reveal` for expand/collapse. A button that opens an overlay becomes it (*Motion → Liquid*): open Popover, Menu and Modal with their Trigger so they flow out of the button, never an overlay of your own with its own motion, and never `liquid={false}` without a designer's `vita-allow`. Text never blurs and `font-weight` never transitions; nothing shows between two pages, tabs or app columns, and a column never stands empty (*Motion → Choreography*).
7. **Touch check** (`docs/decisions/touch.md`): anything hover reveals also shows under `pointer-coarse:`; a small *standalone* control gets `tap` (never rows, tabs or grouped buttons); a continuous animation must stop off-screen and cost nothing per frame on a phone (no per-frame filters, no `will-change` on many elements); a control a thumb can hold answers the hold (drag, slide, pick on lift) with `touch-pan-y`, never `touch-none`; a button a phone must fit has an icon (it goes icon-only on touch, except the primary); nothing is `fullWidth` outside an `ActionBar`; the page never scrolls sideways (check at 390px).
8. **Interaction check** (`docs/decisions/cursors.md`): every interactive element has all its states (hover, pressed, focus, open or selected, disabled), each eased with motion tokens and listed in the doc's States section; its cursor matches the interaction (hand, text, grab, not-allowed).
9. Run `pnpm llms`, then `pnpm check`.
10. For visual changes, run `pnpm visual`: no uncaught errors, no phantom or sideways scroll, nothing gliding after load, axe (WCAG A/AA) clean, and a screenshot diff against your local baseline (`--update` accepts).

### Rules

- **Disclosure chevrons point down when closed and up when open.** Any chevron that reveals content below it (accordion, dropdown, section, expandable row, tree node) follows this rule, and it rotates with a transition. Chevrons pointing sideways only mean "go to" or "open to the side" (navigation rows, submenus, pagination).
- **The playground is product code.** It must pass `pnpm audit:ds` with zero violations (dogfooding).
- **Tokens:** new semantic tokens go in `src/styles/tokens.css` (light + dark), are mapped in `src/styles/vita.css`, and are documented in `docs/foundations/color.md` (or the relevant foundation). Never add knobs lightly: the promise is "about 10 variables".
- **Breaking changes** (renamed props, removed variants) need a note in the component doc and in the commit message.
