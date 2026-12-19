import resumeFallback from "@/data/resume.json"
import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("next/cache", () => ({
  unstable_cache: (fn: () => Promise<unknown>) => fn,
}))

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe("getResumeData", () => {
  it("renders the snapshot instead of waiting out a slow RxResume", async () => {
    vi.useFakeTimers()
    vi.stubGlobal("fetch", () => new Promise(() => {}))
    const { getResumeData, RESUME_COLD_WAIT_MS } = await import(
      "@/lib/get-resume-data"
    )

    const pending = getResumeData()
    await vi.advanceTimersByTimeAsync(RESUME_COLD_WAIT_MS)

    await expect(pending).resolves.toBe(resumeFallback)
  })
})
