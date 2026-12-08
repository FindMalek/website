import { afterEach, describe, expect, it, vi } from "vitest"

import { clientIp, rateLimit } from "@/lib/rate-limit"

// The limiter is module state, so every test uses its own keys.
describe("rateLimit", () => {
  afterEach(() => vi.useRealTimers())

  it("does not count a blocked request against the other limits", () => {
    const ip = { key: "a:ip", limit: 1, windowMs: 60_000 }
    const all = { key: "a:all", limit: 2, windowMs: 60_000 }

    expect(rateLimit(ip, all).ok).toBe(true)
    expect(rateLimit(ip, all).ok).toBe(false)
    // Had the blocked call counted, "all" would be at 2 and refuse this.
    expect(rateLimit(all).ok).toBe(true)
  })

  it("lets a key through again once its window has passed", () => {
    vi.useFakeTimers()
    const limit = { key: "b:ip", limit: 1, windowMs: 1_000 }

    expect(rateLimit(limit).ok).toBe(true)
    expect(rateLimit(limit).ok).toBe(false)
    vi.advanceTimersByTime(1_000)
    expect(rateLimit(limit).ok).toBe(true)
  })
})

describe("clientIp", () => {
  it("trusts the last x-forwarded-for entry, the one Traefik appended", () => {
    const headers = new Headers({ "x-forwarded-for": "6.6.6.6, 203.0.113.7" })
    expect(clientIp(headers)).toBe("203.0.113.7")
  })
})
