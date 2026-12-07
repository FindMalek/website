import assert from "node:assert/strict"
import { test } from "node:test"

import { isPostLive } from "../lib/blog"

test("a scheduled post goes live at midnight UTC on its date", () => {
  const post = { status: "published" as const, publishedAt: "2026-12-09" }
  assert.equal(isPostLive(post, new Date("2026-12-08T23:59:59Z")), false)
  assert.equal(isPostLive(post, new Date("2026-12-09T00:00:00Z")), true)
  // late evening on the 8th in New York is already the 9th in UTC
  assert.equal(isPostLive(post, new Date("2026-12-08T20:00:00-05:00")), true)
})

test("a draft never goes live", () => {
  const post = { status: "draft" as const, publishedAt: "2020-01-01" }
  assert.equal(isPostLive(post), false)
})
