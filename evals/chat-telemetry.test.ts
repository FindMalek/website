import assert from "node:assert/strict"
import { test } from "node:test"

import { maskContact, turnCost } from "../lib/chat-telemetry"

test("masks emails and phone numbers but keeps years, dates and my email", () => {
  assert.equal(
    maskContact(
      "mail jane.doe+cv@acme.co.uk or hi@findmalek.com, call +216 22 123 456, 22123456 or (415) 555-0134. I worked there 2019-2023, started 2024-01-15."
    ),
    "mail [email] or hi@findmalek.com, call [phone], [phone] or [phone]. I worked there 2019-2023, started 2024-01-15."
  )
})

test("keeps numeric ranges, year lists and IPs that are not phones", () => {
  const text = "budget 5000-10000, 2019 2020 2021, host 192.168.100.200"
  assert.equal(maskContact(text), text)
  assert.equal(maskContact("call 06-12345678"), "call [phone]")
})

test("masks a 2,000 char run without @ in under 5ms", () => {
  for (const run of [
    "a".repeat(2000),
    "a.".repeat(1000),
    `a@${"a.".repeat(999)}`,
  ]) {
    maskContact(run)
    const start = performance.now()
    maskContact(run)
    assert.ok(performance.now() - start < 5, `${run.slice(0, 4)}...`)
  }
})

test("prices fresh, cached and output tokens per model", () => {
  const usage = {
    inputTokens: 12_000,
    inputTokenDetails: {
      noCacheTokens: 2_000,
      cacheReadTokens: 9_000,
      cacheWriteTokens: 1_000,
    },
    outputTokens: 300,
    outputTokenDetails: { textTokens: 300, reasoningTokens: 0 },
    totalTokens: 12_300,
  }
  // 2000*0.1 + 9000*0.01 + 1000*0.125 + 300*0.5 = 565 per million
  assert.equal(turnCost("anthropic:claude-haiku-5-5", usage), 0.000565)
  assert.equal(turnCost("anthropic:unknown-model", usage), null)
})
