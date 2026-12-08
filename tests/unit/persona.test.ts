import { afterEach, describe, expect, it, vi } from "vitest"

import { classify, mergePersona } from "@/lib/persona"

describe("classify", () => {
  it("ranks a hiring message over the stack it mentions", () => {
    expect(classify("we're hiring a senior typescript engineer")).toBe(
      "recruiter"
    )
  })

  it("does not read a bare 'role' as recruiting", () => {
    expect(classify("what role did you play on lodesong?")).toBe("visitor")
  })

  it("matches arabic without word boundaries", () => {
    expect(classify("هل عندك وظيفة شاغرة؟")).toBe("recruiter")
  })
})

describe("mergePersona", () => {
  afterEach(() => vi.unstubAllGlobals())

  it("never downgrades a stronger persona for the session", () => {
    const store = new Map<string, string>()
    vi.stubGlobal("sessionStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    })

    expect(mergePersona("client")).toEqual({ persona: "client", changed: true })
    expect(mergePersona("engineer")).toEqual({
      persona: "client",
      changed: false,
    })
    expect(mergePersona("recruiter")).toEqual({
      persona: "recruiter",
      changed: true,
    })
  })
})
