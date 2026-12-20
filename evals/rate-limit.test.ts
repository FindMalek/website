import assert from "node:assert/strict"
import { test } from "node:test"

import { clientIp, rateLimit } from "../lib/rate-limit"

const MINUTE = 60_000
const HOUR = 60 * MINUTE

test("blocks the call after the limit is used", () => {
  const limit = { key: "count:1.1.1.1", limit: 3, windowMs: HOUR }
  const results = Array.from({ length: 4 }, () => rateLimit(limit).ok)
  assert.deepEqual(results, [true, true, true, false])
})

test("says how long until the oldest hit leaves the window", (t) => {
  const start = Date.now()
  let now = start
  t.mock.method(Date, "now", () => now)
  const limit = { key: "retry:4.4.4.4", limit: 2, windowMs: MINUTE }
  rateLimit(limit)
  now += 20_000
  rateLimit(limit)
  now += 10_000
  assert.deepEqual(rateLimit(limit), { ok: false, retryAfterSeconds: 30 })
})

test("pruning for a short window keeps keys with a longer window", (t) => {
  const message = { key: "prune:2.2.2.2", limit: 1, windowMs: HOUR }
  assert.equal(rateLimit(message).ok, true)

  const start = Date.now()
  const flood = (minutes: number, from: number) => {
    t.mock.method(Date, "now", () => start + minutes * MINUTE)
    for (let i = from; i < from + 2600; i++) {
      rateLimit({ key: `prune:flood:${i}`, limit: 60, windowMs: MINUTE })
    }
  }
  flood(2, 0)
  flood(4, 2600)

  assert.equal(rateLimit(message).ok, false)
})

test("keys IPv6 visitors by their /64", () => {
  const ip = (address: string) =>
    clientIp(new Headers({ "x-forwarded-for": address }))
  assert.equal(ip("2001:db8:1:2::1"), ip("2001:db8:1:2:ffff:0:0:9"))
  assert.notEqual(ip("2001:db8:1:2::1"), ip("2001:db8:1:3::1"))
  assert.equal(ip("::ffff:203.0.113.7"), "203.0.113.7")
})
