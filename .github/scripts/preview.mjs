// Creates or updates the Dokploy app for one PR, deploys the head branch,
// waits for the build and keeps the sticky PR comment current:
// building when the push starts, then ready or failed with the reason.
import { existsSync, readFileSync } from "node:fs"

import {
  appName,
  changedRoutes,
  dokploy,
  envSecrets,
  findPreviewEnvironment,
  github,
  mask,
  output,
  previewHost,
  summary,
  updateComment,
} from "./preview-lib.mjs"

const env = process.env
const repo = env.GITHUB_REPOSITORY
const pr = Number(env.PR_NUMBER)
const sha = env.HEAD_SHA
const shortSha = sha.slice(0, 7)
const host = previewHost(pr)
const url = `https://${host}`
const TIMEOUT_MS = 25 * 60_000

if (!env.DOKPLOY_URL || !env.DOKPLOY_TOKEN) {
  summary("### Preview skipped\n\n`DOKPLOY_URL` or `DOKPLOY_TOKEN` is not set.")
  output({ ready: "false" })
  process.exit(0)
}

// SITE_NOINDEX makes robots.txt disallow everything and adds X-Robots-Tag.
// PREVIEW_ENV (optional secret) appends extra KEY=value lines, e.g. API keys.
const vars = [
  `NEXT_PUBLIC_APP_URL=${url}`,
  "SITE_NOINDEX=1",
  "OBS_ENVIRONMENT=preview",
  env.PREVIEW_ENV ?? "",
]
  .join("\n")
  .trim()
const secrets = [
  env.DOKPLOY_TOKEN,
  env.GITHUB_TOKEN,
  ...envSecrets(env.PREVIEW_ENV),
]

async function prFiles() {
  const files = []
  for (let page = 1; page <= 30; page++) {
    const batch = await github(
      "GET",
      `repos/${repo}/pulls/${pr}/files?per_page=100&page=${page}`
    )
    files.push(...batch)
    if (batch.length < 100) break
  }
  return files
}

async function ensureApplication(environment) {
  const existing = environment.applications?.find((a) => a.name === appName(pr))
  const applicationId =
    existing?.applicationId ??
    (
      await dokploy("application.create", {
        name: appName(pr),
        appName: appName(pr),
        description: `PR #${pr} of ${repo}`,
        environmentId: environment.environmentId,
      })
    ).applicationId

  // dokploy-network is a full /24; previews live on the bigger dokploy-network-2.
  if (env.DOKPLOY_PREVIEW_NETWORK_ID) {
    await dokploy("application.update", {
      applicationId,
      networkIds: [env.DOKPLOY_PREVIEW_NETWORK_ID],
      detachDokployNetwork: true,
    })
  }

  // Checked every run so a failed domain.create gets retried.
  const domains = await dokploy(
    `domain.byApplicationId?applicationId=${applicationId}`
  )
  if (!domains?.some((d) => d.host === host)) {
    // Covered by the preview wildcard cert (preview-wildcard.yml on the-keep),
    // so Traefik issues nothing new for this host.
    await dokploy("domain.create", {
      applicationId,
      host,
      path: "/",
      port: 3000,
      https: true,
      certificateType: "custom",
      customCertResolver: "cloudflare",
      domainType: "application",
    })
  }
  return applicationId
}

async function waitForDeployment(applicationId, known) {
  const deadline = Date.now() + TIMEOUT_MS
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 10_000))
    const latest = (
      await dokploy(`deployment.all?applicationId=${applicationId}`)
    )
      .filter((d) => !known.has(d.deploymentId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0]
    if (latest && latest.status !== "running") return latest
  }
  return null
}

const changed = changedRoutes(await prFiles().catch(() => []), (path) =>
  existsSync(path) ? readFileSync(path, "utf8") : null
)
// The home page, plus the first page this PR touches (a case study by default).
const extra =
  changed.routes.find((r) => r.path !== "/")?.path ?? "/projects/lodesong"
output({ url, paths: `/ ${extra}` })

const deployment = await github("POST", `repos/${repo}/deployments`, {
  ref: sha,
  environment: `preview-pr-${pr}`,
  description: `website preview for #${pr}`,
  auto_merge: false,
  required_contexts: [],
  transient_environment: true,
  production_environment: false,
})
const setStatus = (state) =>
  github("POST", `repos/${repo}/deployments/${deployment.id}/statuses`, {
    state,
    environment_url: url,
    log_url: env.RUN_URL,
    auto_inactive: true,
  })

// A newer push cancels this run (SIGINT from the runner): say so instead of
// leaving "building" behind if nothing else picks the PR up.
process.once("SIGINT", async () => {
  await Promise.race([
    Promise.allSettled([
      setStatus("inactive"),
      updateComment(repo, pr, { status: "cancelled" }),
    ]),
    new Promise((r) => setTimeout(r, 5_000)),
  ])
  process.exit(130)
})

let result
let error = null
try {
  await setStatus("in_progress")
  await updateComment(repo, pr, {
    status: "building",
    sha,
    url,
    runUrl: env.RUN_URL,
    error: null,
    changed,
    lighthouse: { status: "pending" },
  })

  const environment = await findPreviewEnvironment({ create: true })
  const applicationId = await ensureApplication(environment)

  await dokploy("application.saveGitProvider", {
    applicationId,
    customGitUrl: `https://github.com/${repo}.git`,
    customGitBranch: env.HEAD_REF,
    customGitBuildPath: "/",
    customGitSSHKeyId: null,
    watchPaths: null,
    enableSubmodules: false,
  })
  await dokploy("application.saveBuildType", {
    applicationId,
    buildType: "dockerfile",
    dockerfile: "Dockerfile",
    dockerContextPath: ".",
    dockerBuildStage: "",
    herokuVersion: null,
    railpackVersion: null,
  })
  await dokploy("application.saveEnvironment", {
    applicationId,
    env: vars,
    buildArgs: vars,
    buildSecrets: null,
    createEnvFile: false,
  })

  const known = new Set(
    (await dokploy(`deployment.all?applicationId=${applicationId}`)).map(
      (d) => d.deploymentId
    )
  )
  await dokploy("application.deploy", {
    applicationId,
    title: `PR #${pr} ${shortSha}`,
  })
  const done = await waitForDeployment(applicationId, known)
  result = done?.status === "done" ? "ready" : "failed"
  if (!done)
    error = `timed out after ${TIMEOUT_MS / 60_000} minutes waiting for the Dokploy build`
  else if (result === "failed")
    error =
      done.errorMessage ||
      `Dokploy build ${done.status}, the build log is on the Dokploy deployment`
} catch (e) {
  console.error(e)
  result = "failed"
  error = e?.message ?? String(e)
}

const ok = result === "ready"
// Lighthouse only needs `ready`; a GitHub hiccup below must not hide it.
output({ ready: String(ok) })
await Promise.allSettled([
  setStatus(ok ? "success" : "failure"),
  updateComment(repo, pr, {
    status: result,
    error: ok ? null : mask(error, secrets),
    lighthouse: ok
      ? { status: "pending" }
      : { status: "skipped", note: "the preview did not deploy" },
  }),
]).then((settled) =>
  settled
    .filter((s) => s.status === "rejected")
    .forEach((s) => console.error(s.reason))
)
summary(
  `### Preview ${result}\n\n${url}${ok ? "" : `\n\n${mask(error, secrets)}`}`
)
if (!ok) process.exit(1)
