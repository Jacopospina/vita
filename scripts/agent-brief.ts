/**
 * The landing page, readable by agents. Most agents read a page's HTML without running it, and the showcase is drawn
 * by script, so they found an empty root. This plugin writes a brief of the whole system into that root and ships the
 * agent files beside the site, at their repo paths, so every link in the brief and in llms.txt works.
 * People never see the brief: it hides while the page boots, and the showcase replaces it. It is read from the docs,
 * the skills and package.json at build time, and a missing section fails the build, so it can't drift.
 */
import fs from "node:fs"
import path from "node:path"
import { marked } from "marked"
import type { Plugin } from "vite"

type Item = { path: string; title: string; summary: string; status?: string }
type Entry = { section: string; slug: string; path: string; title?: string; summary?: string; status?: string }

const SOURCE = "https://github.com/Jacopospina/vita"

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
const inline = (s: string) => marked.parseInline(s, { async: false })

/** A doc without its frontmatter, its headings a level down (they sit under the brief's own), alerts as plain quotes. */
const body = (src: string) => src.replace(/^---\n[\s\S]*?\n---\n/, "").replace(/^(#{2,5}) /gm, "#$1 ").replace(/^> \[!\w+\] ?/gm, "> ")

/** Every markdown file under a folder, as repo paths. */
function markdown(root: string, dir: string): string[] {
  return fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? markdown(root, `${dir}/${d.name}`) : d.name.endsWith(".md") ? [`${dir}/${d.name}`] : [])
}

/** The brief: what Vita is and believes, how it's themed, then everything in it, each item linked to its markdown. */
export function brief(root: string) {
  const read = (p: string) => fs.readFileSync(path.join(root, p), "utf8")
  const html = (src: string) => marked.parse(src, { async: false })
  const whole = (p: string) => html(body(read(p)))
  /** What a doc says before its first section, or under one heading. */
  const part = (p: string, heading?: string) => {
    const lines = body(read(p)).split("\n")
    const start = heading ? lines.indexOf(`### ${heading}`) : -1
    if (heading && start < 0) throw new Error(`agent brief: ${p} has no "## ${heading}"`)
    const end = lines.findIndex((l, i) => i > start && l.startsWith("### "))
    return html(lines.slice(start + 1, end < 0 ? undefined : end).join("\n"))
  }
  const { description } = JSON.parse(read("package.json")) as { description: string }
  const { entries } = JSON.parse(read("docs/index.json")) as { entries: Entry[] }
  const of = (section: string) => entries.filter((e) => e.section === section)
  const summary = (section: string, slug: string) => {
    const e = entries.find((x) => x.section === section && x.slug === slug)
    if (!e?.summary) throw new Error(`agent brief: docs/${section}/${slug}.md has no summary`)
    return `<p><a href="${e.path}">${escape(e.title ?? slug)}</a>: ${inline(e.summary)}</p>`
  }
  const status = (s?: string) => (s && s !== "stable" && s !== "accepted" ? ` (${escape(s)})` : "")
  const list = (items: Item[]) =>
    `<ul>${items.map((e) => `<li><a href="${e.path}">${escape(e.title)}</a>${status(e.status)}: ${inline(e.summary)}</li>`).join("")}</ul>`
  const docs = (section: string) => list(of(section).map((e) => ({ ...e, title: e.title ?? e.slug, summary: e.summary ?? "" })))
  const skills = fs.readdirSync(path.join(root, "skills")).sort().map((name) => ({
    path: `skills/${name}/SKILL.md`,
    title: name,
    summary: /^description:\s*(.*)$/m.exec(read(`skills/${name}/SKILL.md`))?.[1] ?? "",
  }))
  const counts = `${of("components").length} components, ${of("patterns").length} patterns, ${of("foundations").length} foundations, ${of("decisions").length} decisions with their reasons and ${skills.length} agent skills`
  return [
    `<article data-vita-brief>`,
    `<h1>Vita: the first agentic design system</h1>`,
    `<p>${escape(description)}</p>`,
    `<p>${counts}. Each links to its page in markdown: <a href="llms.txt">llms.txt</a> lists them all with when to use each, and <a href="docs/index.json">docs/index.json</a> holds the same as data. Source on <a href="${SOURCE}">GitHub</a>.</p>`,
    `<h2>What Vita is</h2>`, summary("identity", "about"), whole("docs/identity/about.md"),
    `<h2>Principles</h2>`, summary("identity", "principles"), part("docs/identity/principles.md"), part("docs/identity/principles.md", "Vita's principles"),
    `<h2>Getting started</h2>`, docs("getting-started"),
    `<h2>Agent skills</h2>`, list(skills),
    `<h2>Tokens</h2>`, summary("foundations", "theming"), part("docs/foundations/theming.md", "The knobs"),
    summary("foundations", "color"), part("docs/foundations/color.md"), part("docs/foundations/color.md", "Semantic families"),
    `<h2>Foundations</h2>`, docs("foundations"),
    `<h2>Components</h2>`, docs("components"),
    `<h2>Patterns</h2>`, docs("patterns"),
    `<h2>Decisions</h2>`, docs("decisions"),
    `</article>`,
  ].join("\n")
}

/** Writes the brief into the landing page (showcase.html) and ships llms.txt, docs/index.json and every doc and skill. */
export function agentBrief(): Plugin {
  let root = ""
  return {
    name: "vita-agent-brief",
    configResolved(config) {
      root = config.root
    },
    transformIndexHtml: {
      // After Vite's own pass, so the links stay as written instead of becoming hashed assets.
      order: "post",
      handler(page, ctx) {
        if (path.basename(ctx.filename) !== "showcase.html") return
        const empty = '<div id="root"></div>'
        if (!page.includes(empty)) throw new Error(`agent brief: showcase.html has no empty ${empty}`)
        const { description } = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")) as { description: string }
        return {
          html: page.replace(empty, `<div id="root">${brief(root)}</div>`),
          tags: [
            { tag: "meta", attrs: { name: "description", content: description }, injectTo: "head" },
            { tag: "link", attrs: { rel: "alternate", type: "text/markdown", href: "llms.txt", title: "Vita for agents" }, injectTo: "head" },
            // Hidden from the first paint: people see the showcase, which replaces the brief once it runs.
            { tag: "style", children: "[data-vita-booting] [data-vita-brief] { display: none }", injectTo: "head" },
          ],
        }
      },
    },
    generateBundle() {
      for (const fileName of ["llms.txt", "docs/index.json", ...markdown(root, "docs"), ...markdown(root, "skills")])
        this.emitFile({ type: "asset", fileName, source: fs.readFileSync(path.join(root, fileName)) })
    },
  }
}
