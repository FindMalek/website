// Shared helpers for the PR preview workflows. Node 24, no dependencies.
import { appendFileSync } from "node:fs"

export const PROJECT_NAME = "website-previews"
export const MARKER = "<!-- website-preview -->"

const env = process.env

export const appName = (pr) => `pr-${pr}-website`
export const previewHost = (pr) =>
  `${appName(pr)}.${env.PREVIEW_DOMAIN || "preview.findmalek.engineer"}`

export function summary(text) {
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `${text}\n`)
  console.log(text)
}

async function call(url, init, label) {
  const res = await fetch(url, init)
  const text = await res.text()
  if (!res.ok) throw new Error(`${label} failed (${res.status}): ${text.slice(0, 300)}`)
  return text ? JSON.parse(text) : null
}

// Dokploy tRPC-over-REST API, auth with the x-api-key header.
export function dokploy(path, body) {
  const base = String(env.DOKPLOY_URL).replace(/\/+$/, "")
  const headers = { "x-api-key": env.DOKPLOY_TOKEN, accept: "application/json" }
  if (!body) return call(`${base}/api/${path}`, { headers }, `dokploy ${path}`)
  return call(
    `${base}/api/${path}`,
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
    project = (await dokploy("project.all")).find((p) => p.name === PROJECT_NAME)
  }
  return project?.environments?.find((e) => e.isDefault) ?? project?.environments?.[0]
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

export async function upsertComment(repo, pr, text) {
  const body = `${MARKER}\n${text}`
  const comments = await github("GET", `repos/${repo}/issues/${pr}/comments?per_page=100`)
  const existing = comments.find((c) => c.body?.startsWith(MARKER))
  if (existing) return github("PATCH", `repos/${repo}/issues/comments/${existing.id}`, { body })
  return github("POST", `repos/${repo}/issues/${pr}/comments`, { body })
}
