import { defineConfig, devices } from "@playwright/test"

// Smoke tests against the production build: `pnpm build` first, then
// `pnpm test:e2e` starts `next start` itself. E2E_BASE_URL points the same
// specs at a running site instead (a PR preview, production).
const port = Number(process.env.E2E_PORT ?? 3100)
const external = process.env.E2E_BASE_URL
const baseURL = external ?? `http://127.0.0.1:${port}`
const ci = !!process.env.CI

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  workers: ci ? 2 : undefined,
  reporter: ci ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: external
    ? undefined
    : {
        command: `pnpm exec next start --port ${port}`,
        url: `${baseURL}/api/health`,
        reuseExistingServer: !ci,
        timeout: 60_000,
      },
})
