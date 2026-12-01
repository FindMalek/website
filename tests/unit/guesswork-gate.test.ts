import { describe, expect, it } from "vitest"

import { shows } from "@/components/site/case-study/interactive/guesswork/gate-lab"

describe("guesswork gate", () => {
  it("never shows a top score under the floor, even on a sure match", () => {
    expect(shows(0.29, 1)).toBe(false)
  })

  it("shows a confident match from the floor up", () => {
    expect(shows(0.3, 0.5)).toBe(true)
  })

  it("lets a decisive score override a weak match check", () => {
    expect(shows(0.9, 0.1)).toBe(true)
    expect(shows(0.89, 0.49)).toBe(false)
  })
})
