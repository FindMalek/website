// Creates or updates the Dokploy app for one PR, deploys the head branch,
// waits for the build and reports back on the PR.
import {
  appName,
  dokploy,
  findPreviewEnvironment,
  github,
  previewHost,
  summary,
  upsertComment,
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
  process.exit(0)
}

// SITE_NOINDEX makes robots.txt disallow everything and adds X-Robots-Tag.
// PREVIEW_ENV (optional secret) appends extra KEY=value lines, e.g. API keys.
const vars = [`NEXT_PUBLIC_APP_URL=${url}`, "SITE_NOINDEX=1", "OBS_ENVIRONMENT=preview", env.PREVIEW_ENV ?? ""]
  .join("\n")
  .trim()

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

  // Checked every run so a failed domain.create gets retried.
  const domains = await dokploy(`domain.byApplicationId?applicationId=${applicationId}`)
  if (!domains?.some((d) => d.host === host)) {
    // Covered by the *.preview.findmalek.engineer wildcard cert, so Traefik
    // issues nothing new for this host.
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
    const latest = (await dokploy(`deployment.all?applicationId=${applicationId}`))
      .filter((d) => !known.has(d.deploymentId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0]
    if (latest && latest.status !== "running") return latest
  }
  return null
}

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

let result
try {
  await setStatus("in_progress")
  await upsertComment(repo, pr, `**Preview** building \`${shortSha}\` for ${url} ([run](${env.RUN_URL}))`)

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
    (await dokploy(`deployment.all?applicationId=${applicationId}`)).map((d) => d.deploymentId)
  )
  await dokploy("application.deploy", {
    applicationId,
    title: `PR #${pr} ${shortSha}`,
  })
  const done = await waitForDeployment(applicationId, known)
  result = done?.status === "done" ? "ready" : done ? "failed" : "timed out"
} catch (error) {
  console.error(error)
  result = "failed"
}

const ok = result === "ready"
await setStatus(ok ? "success" : "failure")
await upsertComment(
  repo,
  pr,
  ok
    ? `**Preview** ready for \`${shortSha}\`: ${url}\n\nnoindex, deleted when the PR closes.`
    : `**Preview** ${result} for \`${shortSha}\`. See the [run](${env.RUN_URL}) and the Dokploy logs.`
)
summary(`### Preview ${result}\n\n${url}`)
if (!ok) process.exit(1)
