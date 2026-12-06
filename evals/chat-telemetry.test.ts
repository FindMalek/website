import assert from "node:assert/strict"
import { test } from "node:test"

import {
  maskContact,
  scrub,
  startChatTurn,
  turnCost,
} from "../lib/chat-telemetry"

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

test("masks dashed phones that look like ranges", () => {
  assert.equal(
    maskContact("20-123456, 71-123456 or 1234-5678"),
    "[phone], [phone] or [phone]"
  )
  assert.equal(maskContact("10000-20000"), "10000-20000")
})

test("masks phones written with Unicode dashes but keeps year ranges", () => {
  assert.equal(
    maskContact("+216 20\u2011123\u2011456 or 415\u2013555\u20130134"),
    "[phone] or [phone]"
  )
  assert.equal(maskContact("2019\u20132023"), "2019\u20132023")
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

test("sends GlitchTip the error type and frames, never the message", () => {
  const error = new Error(
    'Invalid input for tool: Value: {"query":"jane@acme.co"}'
  )
  error.name = "InvalidToolInputError"
  const safe = scrub({ kind: "tool", tool: "searchPortfolio", error })
  assert.equal(safe.name, "InvalidToolInputError")
  assert.equal(safe.message, "searchPortfolio tool failed")
  const named = scrub({
    kind: "tool",
    tool: `mail jane@acme.co ${"z".repeat(99)}`,
    error,
  })
  assert.doesNotMatch(named.message, /jane/)
  assert.ok(named.message.length <= 64 + " tool failed".length)
  assert.doesNotMatch(safe.stack ?? "", /jane|query/)
  assert.match(safe.stack ?? "", /\n\s+at /)
})

test("drops bad page and locale, masks topics and caps the error", async () => {
  process.env.OTEL_EXPORTER_OTLP_ENDPOINT = "https://o2.test/api/org"
  process.env.OTEL_EXPORTER_OTLP_HEADERS = "Authorization=Basic%20x"
  const bodies: string[] = []
  const realFetch = globalThis.fetch
  globalThis.fetch = async (_url, init) => {
    bodies.push(String(init?.body))
    return new Response(null, { status: 200 })
  }
  try {
    const log = async (page: string, locale: string) => {
      const turn = startChatTurn({
        conversationId: "abcdefgh",
        turn: 1,
        page,
        persona: undefined,
        locale,
        message: "hi",
      })
      turn.fail(new Error("stop"))
      await turn.flush()
      return JSON.parse(bodies.at(-1) ?? "[]")[0]
    }
    const good = await log("/projects/jobflow", "fr-FR")
    assert.equal(good.page, "/projects/jobflow")
    assert.equal(good.locale, "fr-FR")
    const bad = await log(`/${"x".repeat(300)}`, "x".repeat(200))
    assert.equal(bad.page, undefined)
    assert.equal(bad.locale, undefined)

    const turn = startChatTurn({
      conversationId: "abcdefgh",
      turn: 1,
      page: "/",
      persona: undefined,
      locale: "en",
      message: "hi",
    })
    turn.onChunk({
      type: "tool-call",
      toolName: "searchPortfolio",
      input: { query: "x", topics: ["call me 22123456"] },
    })
    turn.fail(new Error(`jane@acme.co ${"y".repeat(900)}`))
    await turn.flush()
    const record = JSON.parse(bodies.at(-1) ?? "[]")[0]
    assert.equal(JSON.parse(record.tool_calls)[0].topics, "call me [phone]")
    assert.ok(record.error.length <= 500)
    assert.doesNotMatch(record.error, /jane/)
  } finally {
    globalThis.fetch = realFetch
    delete process.env.OTEL_EXPORTER_OTLP_ENDPOINT
    delete process.env.OTEL_EXPORTER_OTLP_HEADERS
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
