# How we write

Write like the best product makers: calm, precise and free of hype. Every word is there for the reader, and none is there to impress.

## Who reads

- **Agents** build Vita and build with it. They follow every word, so write only what you mean.
- **Designers and engineers** use Vita in their products. They read the first line and the left edge, so put the point there.

## Voice

- **Calm and plain.** Everyday words, short sentences, no exclamation marks: "Run the checks before you open a PR."
- **Precise.** Name the number, the file and the thing: "3 rows", never "a few rows".
- **Two voices.** Working text (these docs, briefs, PR summaries, commits and comments) is calm and plain. When Vita speaks for itself, it speaks as the Creator (`docs/foundations/content.md`, "Vita's own voice").

## Shape

- **The point first.** The first line holds the answer, and headings start with the information (`docs/foundations/content.md`, "Write for the scan").
- **Two sentences, then cards.** A paragraph stops at two sentences; anything longer becomes a list. `pnpm check` fails a longer paragraph in `docs/`.
- **Half the words.** Cut what you first wrote by about half; what's left is the point.
- **Only what the reader can't see.** Write the insight, the rule or the trade-off. Never describe code, a screen, the site's navigation or tabs, a page's own structure, how it was generated, or past renames.
- **A rule says what to do, and why.** Lead with the right way and its reason, so an agent can judge a case the rule didn't foresee instead of following it blindly. The wrong way is only the example of what goes wrong: a red ✕ card names it, then the right way.
- **Point at real files.** A path to a missing file sends every agent the wrong way; `pnpm check` fails on one in backticks.

## Never

- **The em dash.** Use a comma, colon, full stop or parentheses. `pnpm check` fails on one.
- **Hype.** Name what it does, with the number or the fact, because robust, seamless, powerful, delightful and "not just X, it's Y" describe nothing. `pnpm check` fails them in Vita's own text and `vita audit` in a product's UI copy; `scripts/hype.json` lists each with what to write instead.
- **Filler.** Start at the point and stop once it's made, because a preamble, a recap or throat-clearing only delays it.
- **Another company's name.** Vita names no external design system or vendor; describe the idea instead.
- **A real client.** The example product is Theo, in docs and demos alike.

## Vita's docs pages

The docs renderer turns markdown into Vita components, so write for it:

- **Every rule is a card.** Use a list whose items start with `**Title.** one sentence.` Numbered lists become numbered cards.
- **Alerts instead of paragraphs.** Use `> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]` or `> [!CAUTION]` for the one thing to remember, at most 2 per page.
- **Comparisons are tables.** Tables become structured lists.
- **Negative lists** under a heading containing "Don't", "Never" or "Avoid" render as red ✕ cards.
- **Setup is marked, not explained.** A page that needs the maker's input gets `setup`, `setup_title`, `setup_skill`, `setup_prompt` and `setup_files` in its frontmatter; a single card gets `<!-- setup: vita/<file> | hint -->`. Locally they show "Setup" until those files are filled in with no `vita:unset` left, and the page's note copies `setup_prompt` for an agent.

## Comments and commits

- **Comments say why, never what.** Most code needs none.
- **Commit titles name the thing, then the outcome.** "Data table: selected rows next to each other join into one band."

## Changing a doc

- **Reread the whole page.** A new line changes the lines around it: rewrite until the page reads as one piece, and cut what the change made redundant.
