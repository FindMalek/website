// Deletes the Dokploy app of a closed PR and retires its GitHub deployments.
import {
  appName,
  dokploy,
  findPreviewEnvironment,
  github,
  summary,
  updateComment,
} from "./preview-lib.mjs"

const env = process.env
const repo = env.GITHUB_REPOSITORY
const pr = Number(env.PR_NUMBER)

if (!env.DOKPLOY_URL || !env.DOKPLOY_TOKEN) {
  summary(
    "### Preview cleanup skipped\n\n`DOKPLOY_URL` or `DOKPLOY_TOKEN` is not set."
  )
  process.exit(0)
}

const environment = await findPreviewEnvironment({ create: false })
const app = environment?.applications?.find((a) => a.name === appName(pr))
if (app) {
  // A build still running when the app is deleted can recreate its service
  // afterwards, so wait for it (bounded) before deleting.
  const deadline = Date.now() + 15 * 60_000
  while (Date.now() < deadline) {
    const deployments = await dokploy(
      `deployment.all?applicationId=${app.applicationId}`
    )
    if (!deployments.some((d) => d.status === "running")) break
    await new Promise((r) => setTimeout(r, 15_000))
  }
  await dokploy("application.delete", { applicationId: app.applicationId })
}

// The comment says "removed" even when the app was never created (closed
// mid-build), and the deployments are retired best effort.
try {
  const deployments = await github(
    "GET",
    `repos/${repo}/deployments?environment=preview-pr-${pr}&per_page=100`
  )
  for (const d of deployments) {
    await github("POST", `repos/${repo}/deployments/${d.id}/statuses`, {
      state: "inactive",
    })
  }
} catch (error) {
  console.error(error)
}

await updateComment(
  repo,
  pr,
  { status: "removed", error: null, runUrl: env.RUN_URL },
  { existing: true }
)
summary(
  `### Preview cleanup\n\n${app ? `deleted ${appName(pr)}` : "nothing to delete"}`
)
