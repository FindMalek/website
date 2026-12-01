// Puts Lighthouse into the sticky PR comment.
//   running             the audit started
//   skipped "<reason>"  the preview could not be audited
//   report              read .lighthouseci (collect, upload, assert) and post the scores
import { existsSync, readdirSync, readFileSync } from "node:fs"

import { summary, updateComment } from "./preview-lib.mjs"

const env = process.env
const repo = env.GITHUB_REPOSITORY
const pr = Number(env.PR_NUMBER)
const [mode, note] = process.argv.slice(2)
const DIR = ".lighthouseci"

const readJson = (file, fallback) =>
  existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : fallback

if (mode === "running") {
  await updateComment(repo, pr, { lighthouse: { status: "running" } })
} else if (mode === "skipped") {
  await updateComment(repo, pr, { lighthouse: { status: "skipped", note } })
  summary(`### Lighthouse skipped\n\n${note}`)
} else if (mode === "report") {
  const config = readJson(".github/lighthouserc.json", { ci: {} }).ci
  const assertions = Object.entries(config.assert?.assertions ?? {})
  const floor = (level) =>
    assertions
      .filter(([, [l]]) => l === level)
      .map(
        ([key, [, { minScore }]]) =>
          `${key.replace("categories:", "")} ${Math.round(minScore * 100)}`
      )
      .join(", ")
  const budgets = `fail under ${floor("error")}; warn under ${floor("warn")}`

  const reports = existsSync(DIR)
    ? readdirSync(DIR)
        .filter((f) => /^lhr-.*\.json$/.test(f))
        .map((f) => readJson(`${DIR}/${f}`))
    : []
  const links = readJson(`${DIR}/links.json`, {})
  const pathOf = (u) => new URL(u).pathname

  // One run per URL today; with more, the lowest performance run is kept.
  const byPath = new Map()
  for (const lhr of reports) {
    const path = pathOf(lhr.requestedUrl)
    const scores = Object.fromEntries(
      Object.entries(lhr.categories).map(([id, c]) => [id, c.score])
    )
    const kept = byPath.get(path)
    if (!kept || scores.performance < kept.scores.performance)
      byPath.set(path, {
        path,
        scores,
        // links.json is keyed by the final URL (after redirects).
        report:
          links[lhr.finalDisplayedUrl] ??
          links[lhr.finalUrl] ??
          links[lhr.requestedUrl] ??
          null,
      })
  }
  const order = (env.LIGHTHOUSE_PATHS ?? "").split(" ").filter(Boolean)
  const pages = [...byPath.values()].sort(
    (a, b) => order.indexOf(a.path) - order.indexOf(b.path)
  )

  const label = (r) =>
    `\`${r.url ? pathOf(r.url) : "?"}\` ${r.auditProperty ?? r.auditId} ${Math.round((r.actual ?? 0) * 100)} < ${Math.round((r.expected ?? 0) * 100)}`
  const results = readJson(`${DIR}/assertion-results.json`, []).filter(
    (r) => !r.passed
  )
  const failed = results.filter((r) => r.level === "error").map(label)
  const warnings = results.filter((r) => r.level === "warn").map(label)

  await updateComment(repo, pr, {
    lighthouse: {
      status: "done",
      pages,
      budgets,
      failed,
      warnings,
      note: pages.length
        ? undefined
        : "no report was written, see the workflow run",
    },
  })
  summary(
    `### Lighthouse\n\n${pages
      .map(
        (p) =>
          `- ${p.path}: ${Object.entries(p.scores)
            .map(([k, v]) => `${k} ${Math.round(v * 100)}`)
            .join(", ")}`
      )
      .join("\n")}${failed.length ? `\n\nmissed: ${failed.join(", ")}` : ""}`
  )
} else {
  console.error(`unknown mode: ${mode}`)
  process.exit(2)
}
