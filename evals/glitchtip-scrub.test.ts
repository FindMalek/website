import assert from "node:assert/strict"
import { test } from "node:test"

import { dropConsoleBreadcrumb } from "../lib/chat-telemetry"
import { scrubBreadcrumb, scrubEvent } from "../lib/glitchtip-browser"

test("browser errors drop the query and hash from URLs", () => {
  const event = scrubEvent({
    type: undefined,
    request: {
      url: "https://site.test/blog?q=hiring+remote#top",
      headers: { Referer: "https://site.test/blog?q=secret" },
    },
  })
  const crumb = scrubBreadcrumb({
    category: "navigation",
    data: { from: "/blog?q=a", to: "/blog?q=ab#x" },
  })

  assert.equal(event?.request?.url, "https://site.test/blog")
  assert.equal(event?.request?.headers?.Referer, "https://site.test/blog")
  assert.deepEqual(crumb?.data, { from: "/blog", to: "/blog" })
})

test("console breadcrumbs never reach GlitchTip", () => {
  const logged = {
    category: "console",
    message: "Error in chat API: jane@acme.co",
  }
  assert.equal(scrubBreadcrumb(logged), null)
  assert.equal(dropConsoleBreadcrumb(logged), null)
  assert.ok(dropConsoleBreadcrumb({ category: "fetch" }))
})
