// First-load JS budget: gzip size of every /_next/static script a
// prerendered page asks for in its HTML. Fails CI when a page goes over.
// Run after `pnpm build`. Budgets sit about 10% over the sizes on
// 2026-12-07; lower them when a page gets lighter, raise one only on purpose.
import { readFileSync } from "node:fs"
import { gzipSync } from "node:zlib"

const BUDGET_KB = {
  "/": 450,
  "/archive": 445,
  "/blog": 445,
  "/blog/why-i-built-findplate": 465,
  "/work/jobflow": 485,
  "/projects/lodesong": 485,
}

const html = (route) =>
  `.next/server/app/${route === "/" ? "index" : route.slice(1)}.html`

let failed = false
for (const [route, budget] of Object.entries(BUDGET_KB)) {
  const page = readFileSync(html(route), "utf8")
  const scripts = new Set(
    [...page.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+\.js)"/g)].map(
      (match) => match[1]
    )
  )
  if (scripts.size === 0) {
    throw new Error(
      `${route}: no /_next/static scripts found in ${html(route)}`
    )
  }
  let bytes = 0
  for (const src of scripts) {
    bytes += gzipSync(readFileSync(`.next${src.slice("/_next".length)}`)).length
  }
  const kb = Math.round(bytes / 1024)
  const over = kb > budget
  if (over) failed = true
  console.log(
    `${over ? "over " : "ok   "} ${route.padEnd(30)} ${String(kb).padStart(4)} KB / ${budget} KB (${scripts.size} files)`
  )
}

if (failed) {
  console.error(
    "First-load JS is over budget. See scripts/check-js-budget.mjs."
  )
  process.exit(1)
}
