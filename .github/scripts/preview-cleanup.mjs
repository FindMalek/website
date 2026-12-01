// Deletes the Dokploy app of a closed PR and retires its GitHub deployments.
import {
  appName,
  dokploy,
  findPreviewEnvironment,
  github,
  summary,
  upsertComment,
} from "./preview-lib.mjs"

const env = process.env
const repo = env.GITHUB_REPOSITORY
const pr = Number(env.PR_NUMBER)

if (!env.DOKPLOY_URL || !env.DOKPLOY_TOKEN) {
  summary("### Preview cleanup skipped\n\n`DOKPLOY_URL` or `DOKPLOY_TOKEN` is not set.")
  process.exit(0)
}

const environment = await findPreviewEnvironment({ create: false })
const app = environment?.applications?.find((a) => a.name === appName(pr))
if (app) await dokploy("application.delete", { applicationId: app.applicationId })

const deployments = await github(
  "GET",
  `repos/${repo}/deployments?environment=preview-pr-${pr}&per_page=100`
)
for (const d of deployments) {
  await github("POST", `repos/${repo}/deployments/${d.id}/statuses`, { state: "inactive" })
}

if (app) await upsertComment(repo, pr, "**Preview** removed, the PR is closed.")
summary(`### Preview cleanup\n\n${app ? `deleted ${appName(pr)}` : "nothing to delete"}`)
