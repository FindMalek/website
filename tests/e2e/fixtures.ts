import { test as base, expect } from "@playwright/test"

// Fails a test on any uncaught error or console.error from the site itself
// (hydration mismatches included). Third-party resources that fail without
// their keys in CI (logo.dev, Spotify images) are not the site's errors, and
// neither is the document itself answering 404 on purpose.
export const test = base.extend<{ consoleErrors: string[] }>({
  consoleErrors: [
    async ({ page, baseURL }, use) => {
      const errors: string[] = []
      const origin = new URL(baseURL!).origin
      page.on("pageerror", (error) => errors.push(error.message))
      page.on("console", (message) => {
        if (message.type() !== "error") return
        const source = message.location().url
        if (source && !source.startsWith(origin)) return
        if (source === page.url() && /status of 404/.test(message.text()))
          return
        errors.push(message.text())
      })
      await use(errors)
      // Hydration runs after the SSR markup the tests assert on is visible.
      await page.waitForLoadState("networkidle")
      expect(errors, "console errors").toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
