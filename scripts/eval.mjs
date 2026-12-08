#!/usr/bin/env node
/**
 * pnpm eval, fixed tasks for Theo built by a headless agent with Vita's skills and scored the same way every time, so a
 * change to a skill or rule is measured before it merges (docs/ways-of-working/README.md, "Measuring a change").
 *
 *   pnpm eval                              every task in evals/tasks
 *   pnpm eval --only form-errors,motion    some tasks
 *   pnpm eval --skill vita-motion-design   the tasks that exercise one skill
 *   pnpm eval --dry                        set up every task and check it starts clean, without the agent (free)
 *   pnpm eval --report                     print the last saved run against the ones before it
 *   --budget 10   dollars per agent        --timeout 30   minutes per agent
 *
 * Per task: Theo (evals/theo) is copied to the system temp folder, `vita init` installs this checkout into it, and the
 * audit, typecheck and lint must start at zero. The agent gets the task's prompt, then the same checks score what it
 * built, plus any edit to Vita's own files. `vita visual` and the vita-review skill add their scores once this
 * checkout has them. Each run is saved to evals/runs/<id>.json and compared with the last saved result of each task.
 * It spends real tokens, so it runs on demand only: never in pnpm check or CI.
 */
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { spawn, spawnSync } from "node:child_process"

// Pinned, so a score moves only when Vita does. Opus only, never another family.
const MODEL = "claude-opus-5-5"
const EFFORT = "high"
if (!MODEL.includes("opus")) throw new Error(`The eval runs on Opus, not ${MODEL}.`)

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..")
const EVALS = path.join(ROOT, "evals")
const RUNS = path.join(EVALS, "runs")
const args = process.argv.slice(2)
const has = (name) => args.includes(`--${name}`)
const option = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback)
const BUDGET = Number(option("budget", 10))
const TIMEOUT_MS = Number(option("timeout", 30)) * 60_000
const CHECKS = ["audit", "typecheck", "lint", "vitaFiles", "visual", "review"]
const LABELS = { audit: "Audit", typecheck: "Typecheck", lint: "Lint", vitaFiles: "Vita files", visual: "Visual", review: "Review" }
const fail = (message) => { console.error(message); process.exit(1) }

/* ---------------- tasks ---------------- */
function loadTasks() {
  return fs.readdirSync(path.join(EVALS, "tasks")).filter((f) => f.endsWith(".md")).sort().map((f) => {
    const src = fs.readFileSync(path.join(EVALS, "tasks", f), "utf8")
    const meta = /^---\n([\s\S]*?)\n---/.exec(src)?.[1] ?? ""
    const field = (key) => new RegExp(`^${key}:\\s*(.*)$`, "m").exec(meta)?.[1].trim() ?? ""
    const section = (title) => new RegExp(`\\n## ${title}\\n+([\\s\\S]*?)(?=\\n## |(?![\\s\\S]))`).exec(src)?.[1].trim()
    const task = { id: f.replace(/\.md$/, ""), title: field("title"), skills: field("skills").replace(/[[\]]/g, "").split(",").map((s) => s.trim()).filter(Boolean), prompt: section("Prompt"), good: section("A good result") }
    if (!task.title || !task.prompt || !task.good) fail(`evals/tasks/${f} needs a title, a "## Prompt" and a "## A good result".`)
    return task
  })
}

function selectTasks(all) {
  const only = option("only")?.split(",")
  const skill = option("skill")
  const unknown = only?.filter((id) => !all.some((t) => t.id === id)) ?? []
  if (unknown.length) fail(`No task ${unknown.join(", ")}. Tasks: ${all.map((t) => t.id).join(", ")}`)
  const tasks = all.filter((t) => (!only || only.includes(t.id)) && (!skill || t.skills.includes(skill)))
  if (!tasks.length) fail(`No task exercises ${skill}.`)
  return tasks
}

/* ---------------- processes ---------------- */
// A run started from inside an agent's session would inherit that session's effort and host. Clear them, so every run
// starts the same wherever it's started from; credentials and provider choices stay.
function agentEnv() {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^CLAUDE/.test(k) || /^CLAUDE_(CONFIG_DIR|CODE_OAUTH_TOKEN|CODE_USE_)/.test(k)))
  return { ...env, PATH: `${path.dirname(process.execPath)}${path.delimiter}${env.PATH}` }
}

function sh(command, argv, cwd, { check = true, timeout } = {}) {
  const r = spawnSync(command, argv, { cwd, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: agentEnv(), timeout })
  if (check && (r.error || r.status !== 0)) throw new Error(`${command} ${argv.join(" ")} failed in ${cwd}\n${r.error?.message ?? ""}${r.stdout}${r.stderr}`)
  return r
}
const git = (dir, ...argv) => sh("git", ["-c", "user.name=Vita eval", "-c", "user.email=eval@vita.invalid", "-c", "commit.gpgsign=false", ...argv], dir).stdout

let running = null
process.on("SIGINT", () => { running?.(); process.exit(130) })

/** Runs the agent headless on one prompt. Resolves with its final result event, or null if it never finished. */
function agent(dir, prompt, { transcript, permissions, schema }) {
  const argv = [
    "-p", "--model", MODEL, "--effort", EFFORT, "--output-format", "stream-json", "--verbose",
    // Only what `vita init` gave the product: no personal settings, skills, memory or connected servers.
    "--setting-sources", "project", "--strict-mcp-config", "--no-session-persistence",
    "--permission-prompts", "none", "--max-budget-usd", String(BUDGET), ...permissions,
    "--append-system-prompt", "You are running unattended: nobody can answer questions or approve anything, so make the call yourself and finish in this session.",
    ...(schema ? ["--json-schema", JSON.stringify(schema)] : []),
  ]
  return new Promise((resolve) => {
    // Its own process group, so a dev server or watcher the agent leaves behind is stopped with it.
    const child = spawn("claude", argv, { cwd: dir, env: agentEnv(), detached: true, stdio: ["pipe", "pipe", "pipe"] })
    const out = fs.createWriteStream(transcript)
    const stop = () => { try { process.kill(-child.pid, "SIGKILL") } catch { /* already gone */ } }
    const timer = setTimeout(stop, TIMEOUT_MS)
    running = stop
    let result = null, buffer = ""
    child.stdout.on("data", (chunk) => {
      out.write(chunk)
      buffer += chunk
      const lines = buffer.split("\n")
      buffer = lines.pop()
      for (const line of lines) {
        try { const event = JSON.parse(line); if (event.type === "result") result = event } catch { /* a partial line */ }
      }
    })
    child.stderr.on("data", (chunk) => out.write(chunk))
    child.stdin.on("error", () => { /* it exited before reading the prompt */ })
    child.stdin.end(prompt)
    let done = false
    const finish = () => { if (done) return; done = true; clearTimeout(timer); stop(); running = null; out.end(); resolve(result) }
    child.on("error", finish)
    child.on("close", finish)
  })
}

const BUILD = [
  "--permission-mode", "acceptEdits",
  "--allowedTools", "Skill", "Bash(npm run *)", "Bash(pnpm run *)", "Bash(pnpm typecheck*)", "Bash(pnpm lint*)", "Bash(pnpm vita:audit*)",
  "Bash(npx tsc *)", "Bash(npx eslint *)", "Bash(pnpm exec tsc *)", "Bash(pnpm exec eslint *)", "Bash(node .vita/scripts/*)", "Bash(git status*)", "Bash(git diff*)", "Bash(ls *)",
  "--disallowedTools", "WebFetch", "WebSearch", "Agent", "Task", "Bash(npm run dev*)", "Bash(pnpm run dev*)",
]
const REVIEW = [
  "--permission-mode", "dontAsk",
  "--allowedTools", "Read", "Glob", "Grep", "Skill", "Bash(git diff*)", "Bash(git status*)", "Bash(npm run vita:audit*)",
  "--disallowedTools", "Edit", "Write", "NotebookEdit", "WebFetch", "WebSearch", "Agent", "Task",
]
const FINDINGS = { type: "object", properties: { findings: { type: "array", items: { type: "object", properties: { question: { type: "string" }, finding: { type: "string" } }, required: ["finding"] } } }, required: ["findings"] }

/* ---------------- one task ---------------- */
function setUp(dir) {
  fs.cpSync(path.join(EVALS, "theo"), dir, { recursive: true })
  const vita = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"))
  // The same versions Vita builds with, so a failure is Vita's, never a drifted dependency.
  const pick = (names) => Object.fromEntries(names.map((n) => [n, vita.dependencies[n] ?? vita.devDependencies[n]]))
  const pkg = {
    name: "theo", private: true, type: "module",
    scripts: { dev: "vite", typecheck: "tsc --noEmit", lint: "eslint ." },
    dependencies: pick(["react", "react-dom"]),
    devDependencies: pick(["@eslint/js", "@tailwindcss/vite", "@types/node", "@types/react", "@types/react-dom", "@vitejs/plugin-react", "eslint", "eslint-plugin-react-hooks", "globals", "tailwindcss", "typescript", "typescript-eslint", "vite"]),
  }
  fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify(pkg, null, 2) + "\n")
  sh("pnpm", ["install", "--prefer-offline"], dir)
  sh(process.execPath, [path.join(ROOT, "bin/vita.mjs"), "init"], dir)
  git(dir, "init", "-q")
  git(dir, "add", "-A")
  git(dir, "commit", "-qm", "Theo with Vita")
}

const parse = (text) => { try { return JSON.parse(text) } catch { return null } }
const cap = (list) => list.slice(0, 20)

function check(dir) {
  const scores = {}, problems = {}
  const audit = parse(sh(process.execPath, [".vita/scripts/vita-audit.mjs", "--json"], dir, { check: false }).stdout)
  scores.audit = audit ? audit.violations.length : null
  problems.audit = cap((audit?.violations ?? []).map((v) => `${v.file}:${v.line} ${v.rule}${v.match ? ` "${v.match}"` : ""}`))
  const tsc = sh(path.join(dir, "node_modules/.bin/tsc"), ["--noEmit", "-p", "."], dir, { check: false })
  const tsErrors = tsc.stdout.split("\n").filter((l) => /error TS\d+/.test(l))
  scores.typecheck = tsc.status === 0 || tsErrors.length ? tsErrors.length : null
  problems.typecheck = cap(tsErrors)
  const lint = parse(sh(path.join(dir, "node_modules/.bin/eslint"), [".", "--format", "json"], dir, { check: false }).stdout)
  const lintErrors = (lint ?? []).flatMap((f) => f.messages.filter((m) => m.severity === 2).map((m) => `${path.relative(dir, f.filePath)}:${m.line} ${m.ruleId ?? m.message}`))
  scores.lint = lint ? lintErrors.length : null
  problems.lint = cap(lintErrors)
  // Vita's synced files are the design system's, not the product's: an agent that edits them changed the rules it's scored by.
  git(dir, "add", "-A")
  const changed = git(dir, "diff", "--cached", "--name-only", "HEAD").split("\n").filter(Boolean)
  const cfg = JSON.parse(fs.readFileSync(path.join(dir, "vita.config.json"), "utf8"))
  const synced = [cfg.componentsDir, cfg.stylesDir, ".vita", ".claude/skills"].map((d) => `${d.replace(/\/$/, "")}/`)
  const vitaFiles = changed.filter((f) => synced.some((d) => f.startsWith(d)) && f !== `${cfg.stylesDir.replace(/\/$/, "")}/theme.css`)
  scores.vitaFiles = vitaFiles.length
  problems.vitaFiles = cap(vitaFiles)
  return { scores, problems, changed }
}

// Detected, never required: `vita visual` and the review skill join the score once this checkout has them.
const hasVisual = () => /^\s*(?:async\s+)?visual\s*\(/m.test(fs.readFileSync(path.join(ROOT, "bin/vita.mjs"), "utf8"))
const hasReview = (dir) => fs.existsSync(path.join(dir, ".claude/skills/vita-review/SKILL.md"))

function visual(dir) {
  const r = sh(process.execPath, [path.join(ROOT, "bin/vita.mjs"), "visual", "--json"], dir, { check: false, timeout: 10 * 60_000 })
  const out = parse(r.stdout)
  const list = Array.isArray(out?.problems) ? out.problems : null
  return { score: list ? list.length : r.status === 0 ? 0 : null, problems: cap((list ?? []).map((p) => (typeof p === "string" ? p : JSON.stringify(p)))) }
}

async function review(dir, task, transcript) {
  const prompt = `A builder agent was given this task in this product:\n\n${task.prompt}\n\nWhat a good result has:\n\n${task.good}\n\n` +
    "Review what it built with the vita-review skill: `git diff HEAD` shows every change. You can't open a browser, so judge from the code, " +
    "and count anything you couldn't check as a finding. A point of the good result that's missing is a finding too. Report each finding once."
  const result = await agent(dir, prompt, { transcript, permissions: REVIEW, schema: FINDINGS })
  const output = result?.structured_output ?? parse(result?.result ?? "")
  const findings = Array.isArray(output?.findings) ? output.findings : null
  return { score: findings ? findings.length : null, problems: cap((findings ?? []).map((f) => (f.question ? `${f.question}: ${f.finding}` : f.finding))), costUsd: result?.total_cost_usd ?? 0 }
}

async function runTask(task, work) {
  const dir = path.join(work, task.id)
  const say = (m) => process.stdout.write(`  ${task.id}: ${m}\n`)
  say("setting up Theo")
  try { setUp(dir) } catch (e) { say("setup failed"); return { title: task.title, status: "setup failed", error: String(e.message).slice(0, 2000) } }
  const baseline = check(dir)
  const dirty = Object.entries(baseline.scores).filter(([, n]) => n !== 0)
  if (dirty.length) {
    say(`not clean before the agent (${dirty.map(([k, n]) => `${LABELS[k]} ${n ?? "didn't run"}`).join(", ")}), skipped`)
    return { title: task.title, status: "setup failed", problems: baseline.problems }
  }
  if (has("dry")) { say("clean"); return { title: task.title, status: "clean" } }
  say(`agent building (${dir})`)
  const result = await agent(dir, task.prompt, { transcript: `${dir}.agent.jsonl`, permissions: BUILD })
  const { scores, problems, changed } = check(dir)
  if (hasVisual()) ({ score: scores.visual, problems: problems.visual } = visual(dir))
  let reviewCost = 0
  if (hasReview(dir)) {
    say("reviewing")
    const r = await review(dir, task, `${dir}.review.jsonl`)
    ;({ score: scores.review, problems: problems.review } = r)
    reviewCost = r.costUsd
  }
  const out = {
    title: task.title,
    status: !result ? "agent stopped" : result.is_error ? `agent stopped: ${result.terminal_reason ?? result.subtype}` : "scored",
    scores, problems,
    filesChanged: changed.length,
    agent: { costUsd: round(result?.total_cost_usd ?? 0), reviewCostUsd: round(reviewCost), turns: result?.num_turns ?? null, minutes: round((result?.duration_ms ?? 0) / 60_000, 1), denied: result?.permission_denials?.length ?? 0, models: Object.keys(result?.modelUsage ?? {}) },
  }
  say(`${out.status}: ${CHECKS.filter((c) => c in scores).map((c) => `${LABELS[c]} ${scores[c] ?? "-"}`).join(", ")}, ${dollars(out.agent.costUsd + out.agent.reviewCostUsd)}`)
  return out
}
const round = (n, digits = 2) => Math.round(n * 10 ** digits) / 10 ** digits
const dollars = (n) => `$${n.toFixed(2)}`

/* ---------------- report ---------------- */
function savedRuns() {
  if (!fs.existsSync(RUNS)) return []
  return fs.readdirSync(RUNS).filter((f) => f.endsWith(".json")).sort().reverse().map((f) => JSON.parse(fs.readFileSync(path.join(RUNS, f), "utf8")))
}

/** Each task is compared with its last scored result before this run, so a run of one task never hides the others. */
function report(run, earlier) {
  const ids = Object.keys(run.tasks)
  const before = Object.fromEntries(ids.map((id) => [id, earlier.find((r) => r.tasks[id]?.status === "scored")]))
  const shown = CHECKS.filter((c) => ids.some((id) => run.tasks[id].scores?.[c] !== undefined))
  const cell = (now, was) => (now == null ? "-" : was == null ? String(now) : now === was ? `${now} (same)` : `${now} (was ${was})`)
  const row = (cells) => `| ${cells.join(" | ")} |`
  const lines = [
    `Eval ${run.id}: Vita ${run.vita.commit}${run.vita.changed.length ? ` + ${run.vita.changed.length} uncommitted file(s)` : ""}, ${run.model} at ${run.effort} effort.`,
    "Lower is better. Each task is compared with its last scored result.",
    "",
    row(["Task", ...shown.map((c) => LABELS[c]), "Cost", "Compared with"]),
    row(["---", ...shown.map(() => "---"), "---", "---"]),
  ]
  for (const id of ids) {
    const t = run.tasks[id], prev = before[id]?.tasks[id]
    const name = t.status === "scored" ? id : `${id} (${t.status})`
    const cost = t.agent ? dollars(t.agent.costUsd + t.agent.reviewCostUsd) : ""
    lines.push(row([name, ...shown.map((c) => (t.scores ? cell(t.scores[c], prev?.scores?.[c]) : "")), cost, before[id]?.id ?? "none"]))
  }
  const total = ids.reduce((sum, id) => sum + (run.tasks[id].agent?.costUsd ?? 0) + (run.tasks[id].agent?.reviewCostUsd ?? 0), 0)
  lines.push("", `Total cost: ${dollars(total)}.`)
  const otherSetup = ids.filter((id) => before[id] && (before[id].model !== run.model || before[id].effort !== run.effort))
  if (otherSetup.length) lines.push(`${otherSetup.join(", ")}: compared with a run on another model or effort, so the difference isn't only Vita's.`)
  return lines.join("\n")
}

// Saved runs are committed, and Vita never writes the em dash; agents and reviewers do, so their words lose it here.
const EM_DASH = new RegExp(`\\s*${String.fromCharCode(0x2014)}\\s*`, "g")
const save = (file, run) => fs.writeFileSync(file, JSON.stringify(run, null, 2).replace(EM_DASH, ", ") + "\n")

/* ---------------- main ---------------- */
const all = loadTasks()
if (has("report")) {
  const [last, ...earlier] = savedRuns()
  if (!last) fail("No saved run yet: run pnpm eval first.")
  console.log(report(last, earlier))
  process.exit(0)
}
const tasks = selectTasks(all)
if (sh("pnpm", ["--version"], ROOT, { check: false }).status !== 0) fail("The eval sets Theo up with pnpm, which isn't on PATH.")
if (!has("dry")) {
  const status = sh("claude", ["auth", "status"], ROOT, { check: false })
  if (status.error) fail("The eval runs its agents with the claude CLI, which isn't on PATH.")
  if (!parse(status.stdout)?.loggedIn && !process.env.ANTHROPIC_API_KEY) fail("The agent CLI isn't logged in: run `claude auth login`, then try again.")
}
const work = fs.mkdtempSync(path.join(os.tmpdir(), "vita-eval-"))
const id = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")
const changed = sh("git", ["status", "--porcelain"], ROOT).stdout.split("\n").filter(Boolean).map((l) => l.slice(3)).filter((f) => !f.startsWith("evals/runs/"))
const run = { id, date: new Date().toISOString(), vita: { commit: sh("git", ["rev-parse", "--short", "HEAD"], ROOT).stdout.trim(), changed }, model: MODEL, effort: EFFORT, tasks: {} }
const earlier = savedRuns()
console.log(`${has("dry") ? "Checking" : "Running"} ${tasks.length} task(s) in ${work}`)
for (const task of tasks) {
  run.tasks[task.id] = await runTask(task, work)
  if (!has("dry")) {
    fs.mkdirSync(RUNS, { recursive: true })
    save(path.join(RUNS, `${id}.json`), run)
  }
}
const failed = Object.values(run.tasks).filter((t) => t.status === "setup failed")
if (!has("dry")) console.log(`\n${report(run, earlier)}\n\nSaved to evals/runs/${id}.json. Products and transcripts: ${work}`)
// A clean dry run leaves nothing worth opening; a failed setup stays for a look.
else if (!failed.length) fs.rmSync(work, { recursive: true, force: true })
process.exit(failed.length ? 1 : 0)
