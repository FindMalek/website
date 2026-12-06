import assert from "node:assert/strict"
import { test } from "node:test"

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
