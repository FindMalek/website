// First-load JS budget: gzip size of every /_next/static script a
// prerendered page loads (script tags and script preloads; the noModule
// polyfill is skipped, modern browsers never fetch it). Covers every
// prerendered public page. Run after `pnpm build`. Budgets sit about 10% over
// the sizes on 2026-12-09; lower them when pages get lighter, raise one only
// on purpose.
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { gzipSync } from "node:zlib"

const ROOT = ".next/server/app"

// First match wins.
const BUDGET_KB = [
  [/^\/$/, 300],
  [/^\/(archive|blog|offline|signature)$/, 290],
  [/^\/travel$/, 300],
  [/^\/blog\//, 320],
  [/^\/(work|projects)\//, 310],
]

function pages(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return entry.name === "api" ? [] : pages(path)
    return entry.name.endsWith(".html") && !entry.name.startsWith("_")
      ? [path]
      : []
  })
}

const sizes = new Map()
function gzipKb(src) {
  if (!sizes.has(src)) {
    const file = `.next${src.slice("/_next".length)}`
    sizes.set(src, gzipSync(readFileSync(file)).length)
  }
  return sizes.get(src)
}

let failed = false
const files = pages(ROOT)
if (files.length === 0) throw new Error(`no prerendered pages in ${ROOT}`)

for (const file of files.sort()) {
  const route =
    file.slice(ROOT.length, -".html".length).replace(/^\/index$/, "") || "/"
  const budget = BUDGET_KB.find(([pattern]) => pattern.test(route))?.[1]
  if (budget === undefined) throw new Error(`${route}: no budget set`)
  const html = readFileSync(file, "utf8")
  const scripts = new Set()
  for (const [tag] of html.matchAll(/<(?:script|link)\b[^>]*>/g)) {
    if (/noModule/i.test(tag)) continue
    if (tag.startsWith("<link") && !/as="script"/.test(tag)) continue
    const src = tag.match(/(?:src|href)="(\/_next\/static\/[^"]+\.js)"/)?.[1]
    if (src) scripts.add(src)
  }
  if (scripts.size === 0) throw new Error(`${route}: no scripts found`)
  const kb = Math.round(
    [...scripts].reduce((sum, src) => sum + gzipKb(src), 0) / 1024
  )
  const over = kb > budget
  if (over) failed = true
  if (over || process.env.BUDGET_VERBOSE) {
    console.log(`${over ? "over" : "ok  "} ${route} ${kb} KB / ${budget} KB`)
  }
}

console.log(`${files.length} pages checked`)
if (failed) {
  console.error(
    "First-load JS is over budget. See scripts/check-js-budget.mjs."
  )
  process.exit(1)
}
