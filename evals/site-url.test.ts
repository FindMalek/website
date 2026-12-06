import assert from "node:assert/strict"
import { test } from "node:test"

test("site URL follows NEXT_PUBLIC_APP_URL so staging links to itself", async () => {
  process.env.NEXT_PUBLIC_APP_URL =
    "https://staging.website.findmalek.engineer/"
  const { siteConfig } = await import("../config/site")
  assert.equal(siteConfig.url, "https://staging.website.findmalek.engineer")
  assert.equal(
    siteConfig.images.default,
    "https://staging.website.findmalek.engineer/opengraph-image"
  )
})
