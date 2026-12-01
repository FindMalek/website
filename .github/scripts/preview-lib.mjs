// Shared helpers for the PR preview workflows. Node 24, no dependencies.
import { appendFileSync } from "node:fs"

export const PROJECT_NAME = "website-previews"
// The sticky comment starts with `<!-- website-preview {state} -->`: the JSON
// is what every job reads back and merges into before re-rendering.
export const MARKER = "website-preview"

const env = process.env

export const appName = (pr) => `pr-${pr}-website`
export const previewHost = (pr, domain = env.PREVIEW_DOMAIN) =>
  `${appName(pr)}.${domain || "preview.findmalek.engineer"}`

export function summary(text) {
  if (env.GITHUB_STEP_SUMMARY)
    appendFileSync(env.GITHUB_STEP_SUMMARY, `${text}\n`)
  console.log(text)
}

export function output(values) {
  const lines = Object.entries(values).map(([k, v]) => `${k}=${v}`)
  if (env.GITHUB_OUTPUT)
    appendFileSync(env.GITHUB_OUTPUT, `${lines.join("\n")}\n`)
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// The home line drops a connection now and then (PR 314 failed on a 10s
// connect timeout to Dokploy). Reads retry any network or gateway error.
// Writes only retry when the request never left (connect errors): a POST that
// timed out may have landed, and a second application.deploy queues a build.
const NOT_SENT = new Set([
  "UND_ERR_CONNECT_TIMEOUT",
  "ECONNREFUSED",
  "ENOTFOUND",
  "EAI_AGAIN",
  "ENETUNREACH",
  "EHOSTUNREACH",
])

async function call(url, init, label, tries = 4) {
  const read = !init.method || init.method === "GET"
  for (let attempt = 1; ; attempt++) {
    let res
    try {
      res = await fetch(url, { ...init, signal: AbortSignal.timeout(60_000) })
    } catch (error) {
      const code = error.cause?.code ?? error.name
      if (attempt >= tries || !(read || NOT_SENT.has(code)))
        throw new Error(`${label} failed: ${code ?? error.message}`)
      await sleep(attempt * 5_000)
      continue
    }
    const text = await res.text()
    if (read && [502, 503, 504].includes(res.status) && attempt < tries) {
      await sleep(attempt * 5_000)
      continue
    }
    if (!res.ok)
      throw new Error(`${label} failed (${res.status}): ${text.slice(0, 300)}`)
    return text ? JSON.parse(text) : null
  }
}

const dokployBase = () => String(env.DOKPLOY_URL).replace(/\/+$/, "")

// Dokploy tRPC-over-REST API, auth with the x-api-key header.
export function dokploy(path, body) {
  const headers = { "x-api-key": env.DOKPLOY_TOKEN, accept: "application/json" }
  if (!body)
    return call(`${dokployBase()}/api/${path}`, { headers }, `dokploy ${path}`)
  return call(
    `${dokployBase()}/api/${path}`,
    {
      method: "POST",
      headers: { ...headers, "content-type": "application/json" },
      body: JSON.stringify(body),
    },
    `dokploy ${path}`
  )
}

// The previews project and its default environment, created on first use.
export async function findPreviewEnvironment({ create }) {
  const projects = await dokploy("project.all")
  let project = projects.find((p) => p.name === PROJECT_NAME)
  if (!project && create) {
    await dokploy("project.create", {
      name: PROJECT_NAME,
      description: "PR previews of FindMalek/website",
    })
    project = (await dokploy("project.all")).find(
      (p) => p.name === PROJECT_NAME
    )
  }
  const environment =
    project?.environments?.find((e) => e.isDefault) ??
    project?.environments?.[0]
  return (
    environment && {
      ...environment,
      projectId: environment.projectId ?? project.projectId,
    }
  )
}

// Same route as the Dokploy dashboard page
// pages/dashboard/project/[projectId]/environment/[environmentId]/services/application/[applicationId].
export function inspectUrl(base, environment, applicationId) {
  const root = String(base).replace(/\/+$/, "")
  if (!environment?.projectId || !environment?.environmentId) return root
  return `${root}/dashboard/project/${environment.projectId}/environment/${environment.environmentId}/services/application/${applicationId}`
}

export function github(method, path, body) {
  return call(
    `${env.GITHUB_API_URL ?? "https://api.github.com"}/${path}`,
    {
      method,
      headers: {
        authorization: `Bearer ${env.GITHUB_TOKEN}`,
        accept: "application/vnd.github+json",
        "content-type": "application/json",
        "x-github-api-version": "2022-11-28",
      },
      body: body ? JSON.stringify(body) : undefined,
    },
    `github ${method} ${path}`
  )
}

export function parseState(body) {
  const match = new RegExp(`<!-- ${MARKER} (\\{.*?\\}) -->`, "s").exec(
    body ?? ""
  )
  if (!match) return {}
  try {
    return JSON.parse(match[1])
  } catch {
    return {}
  }
}

// Comments made before the state existed start with `<!-- website-preview -->`.
// Only the workflow's own comment counts: anyone can post that marker.
async function findSticky(repo, pr) {
  for (let page = 1; page < 10; page++) {
    const comments = await github(
      "GET",
      `repos/${repo}/issues/${pr}/comments?per_page=100&page=${page}`
    )
    const hit = comments.find(
      (c) =>
        c.user?.login === "github-actions[bot]" &&
        c.body?.startsWith(`<!-- ${MARKER}`)
    )
    if (hit) return { id: hit.id, state: parseState(hit.body) }
    if (comments.length < 100) break
  }
  return null
}

// Merges `patch` into the state kept in the sticky comment and re-renders it.
// `existing: true` leaves a PR without a comment alone.
export async function updateComment(
  repo,
  pr,
  patch,
  { existing = false } = {}
) {
  const sticky = await findSticky(repo, pr)
  if (!sticky && existing) return null
  const state = {
    ...sticky?.state,
    ...patch,
    repo,
    pr,
    updatedAt: new Date().toISOString(),
  }
  const body = renderComment(state)
  if (sticky)
    await github("PATCH", `repos/${repo}/issues/comments/${sticky.id}`, {
      body,
    })
  else await github("POST", `repos/${repo}/issues/${pr}/comments`, { body })
  return state
}

// The comment is public: errors from Dokploy can echo env values.
export function mask(text, secrets) {
  return secrets
    .filter((s) => String(s ?? "").length >= 8)
    .reduce(
      (out, secret) => out.split(String(secret)).join("***"),
      String(text ?? "")
    )
}

export function envSecrets(previewEnv) {
  return String(previewEnv ?? "")
    .split("\n")
    .filter((line) => line.includes("="))
    .map((line) => line.slice(line.indexOf("=") + 1).trim())
}

// Routes a PR touches, for the "what changed" list and the Lighthouse pages.
// files: the PR files API ({ filename, status }), read: (path) => contents.
export function changedRoutes(files, read, max = 6) {
  const routes = new Map()
  let other = 0
  for (const { filename, status } of files) {
    const content = /^data\/(projects|work|blog)\/[^/]+\.mdx$/.exec(filename)
    const page = /^app\/((?:[^/[\]()]+\/)*)page\.tsx$/.exec(filename)
    let route = null
    if (content && status !== "removed") {
      const href = /^href:\s*["']?([^"'\n]+?)["']?\s*$/m.exec(
        read(filename) ?? ""
      )?.[1]
      if (href)
        route = {
          path: href,
          og: content[1] === "blog" ? `${href}/og` : `${href}/opengraph-image`,
        }
    } else if (page && status !== "removed") {
      route = { path: `/${page[1].replace(/\/$/, "")}`, og: null }
    }
    if (!route) other++
    else if (!routes.has(route.path)) routes.set(route.path, route)
  }
  const list = [...routes.values()]
  return {
    routes: list.slice(0, max),
    other: other + Math.max(0, list.length - max),
  }
}

export function utc(date) {
  return `${new Date(date).toISOString().slice(0, 16).replace("T", " ")} UTC`
}

const STATUS = {
  building: "🟡 Building",
  ready: "✅ Ready",
  failed: "❌ Failed",
  cancelled: "⚪ Cancelled",
  removed: "⚪ Removed",
}

const CATEGORIES = [
  ["performance", "Perf"],
  ["accessibility", "A11y"],
  ["best-practices", "Best practices"],
  ["seo", "SEO"],
]

function score(value) {
  if (value == null) return "-"
  const n = Math.round(value * 100)
  return `${n >= 90 ? "🟢" : n >= 50 ? "🟠" : "🔴"} ${n}`
}

function tail(text, lines = 25, maxChars = 1800) {
  const out = String(text ?? "")
    .trimEnd()
    .split("\n")
    .slice(-lines)
    .join("\n")
  return out.length > maxChars ? `...${out.slice(-maxChars)}` : out
}

function lighthouseSection(lh, url) {
  if (!lh || lh.status === "pending")
    return ["_Runs once the preview is ready._"]
  if (lh.status === "running") return ["_Running..._"]
  if (lh.status === "skipped") return [`_Skipped: ${lh.note}_`]
  const lines = [
    `| Page | ${CATEGORIES.map(([, label]) => label).join(" | ")} | Report |`,
    `| :-- |${" :-: |".repeat(CATEGORIES.length)} :-- |`,
  ]
  for (const page of lh.pages ?? []) {
    const cells = CATEGORIES.map(([id]) => score(page.scores?.[id]))
    const report = page.report ? `[open](${page.report})` : "-"
    lines.push(
      `| [\`${page.path}\`](${url}${page.path}) | ${cells.join(" | ")} | ${report} |`
    )
  }
  lines.push("")
  if (!lh.pages?.length)
    lines.push(`❌ no results: ${lh.note ?? "Lighthouse did not finish"}`)
  else if (lh.failed?.length)
    lines.push(`❌ budget missed: ${lh.failed.join(", ")}`)
  else lines.push("✅ budgets met")
  if (lh.budgets) lines.push("", `<sub>Budgets: ${lh.budgets}.</sub>`)
  if (lh.warnings?.length)
    lines.push("", `⚠️ under target: ${lh.warnings.join(", ")}`)
  lines.push(
    "",
    "<sub>Mobile, one run, on the homelab: treat performance as indicative.</sub>"
  )
  return lines
}

export function renderComment(s) {
  const json = JSON.stringify(s).replace(/-->/g, "--\\u003e")
  const sha = String(s.sha ?? "").slice(0, 7)
  const commit = s.sha
    ? `[\`${sha}\`](https://github.com/${s.repo}/commit/${s.sha})`
    : "-"
  const preview =
    s.url && s.status !== "removed" ? `[Visit preview](${s.url})` : "-"
  const links = [
    s.inspectUrl && `[Dokploy deployment](${s.inspectUrl})`,
    s.runUrl && `[Workflow run](${s.runUrl})`,
  ].filter(Boolean)
  const lines = [
    `<!-- ${MARKER} ${json} -->`,
    "### Preview",
    "",
    "| App | Status | Preview | Commit | Updated |",
    "| :-- | :-- | :-- | :-- | :-- |",
    `| **website** | ${STATUS[s.status] ?? s.status} | ${preview} | ${commit} | ${utc(s.updatedAt)} |`,
  ]
  if (links.length) lines.push("", links.join(" · "))
  if (s.status === "failed" && s.error)
    lines.push(
      "",
      "<details open><summary>Why it failed</summary>",
      "",
      "```",
      tail(s.error),
      "```",
      "",
      "</details>"
    )
  if (s.status === "removed") {
    lines.push("", "The PR is closed and the preview app is deleted.")
    return lines.join("\n")
  }
  lines.push(
    "",
    "#### Lighthouse",
    "",
    ...lighthouseSection(s.lighthouse, s.url)
  )
  const changed = s.changed ?? { routes: [], other: 0 }
  lines.push("", "#### What changed", "")
  for (const r of changed.routes) {
    const og = r.og ? ` · [OG image](${s.url}${r.og})` : ""
    lines.push(`- [\`${r.path}\`](${s.url}${r.path})${og}`)
  }
  if (!changed.routes.length) lines.push("- no page or content route")
  if (changed.other)
    lines.push(`- ${changed.other} other file${changed.other === 1 ? "" : "s"}`)
  lines.push(
    `- home OG image: [\`/opengraph-image\`](${s.url}/opengraph-image)`,
    "",
    "<sub>noindex, deleted when the PR closes.</sub>"
  )
  return lines.join("\n")
}
