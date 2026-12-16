import { APICallError, streamText } from "ai"
import { convertArrayToReadableStream, MockLanguageModelV4 } from "ai/test"
import { afterEach, describe, expect, it, vi } from "vitest"

import { createFallbackModel, type FallbackEvent } from "@/lib/ai-fallback"
import { getChatModel } from "@/lib/ai-model"

const usage = {
  inputTokens: { total: 10, noCache: 10, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 3, text: 3, reasoning: 0 },
}

function answering(provider: string, text: string) {
  return new MockLanguageModelV4({
    provider,
    doStream: async () => ({
      stream: convertArrayToReadableStream([
        { type: "stream-start", warnings: [] },
        { type: "text-start", id: "1" },
        { type: "text-delta", id: "1", delta: text },
        { type: "text-end", id: "1" },
        {
          type: "finish",
          usage,
          finishReason: { unified: "stop", raw: "end_turn" },
        },
      ]),
    }),
  })
}

function failing(provider: string, statusCode: number, message: string) {
  return new MockLanguageModelV4({
    provider,
    doStream: async () => {
      throw new APICallError({
        message,
        url: `https://${provider}.test/v1`,
        requestBodyValues: {},
        statusCode,
      })
    },
  })
}

function chain(primary: MockLanguageModelV4, fallback: MockLanguageModelV4) {
  const events: FallbackEvent[] = []
  const model = createFallbackModel({
    models: [
      { id: "anthropic:claude-haiku-5-5", model: primary },
      { id: "groq:openai/gpt-oss-120b", model: fallback },
    ],
    onFallback: (event) => events.push(event),
  })
  return { model, events }
}

describe("chat model fallback", () => {
  afterEach(() => vi.unstubAllEnvs())

  it.each([
    "Your credit balance is too low to access the Anthropic API.",
    "You have reached your specified workspace API usage limits.",
  ])("answers from Groq when Anthropic says %s", async (message) => {
    const { model, events } = chain(
      failing("anthropic", 400, message),
      answering("groq", "hi from groq")
    )

    const result = streamText({ model, prompt: "hey", maxRetries: 0 })

    expect(await result.text).toBe("hi from groq")
    expect(events).toEqual([
      {
        from: "anthropic:claude-haiku-5-5",
        to: "groq:openai/gpt-oss-120b",
        reason: "billing",
      },
    ])
  })

  it("falls back when the stream errors before its first token", async () => {
    const overloaded = new MockLanguageModelV4({
      provider: "anthropic",
      doStream: async () => ({
        stream: convertArrayToReadableStream([
          { type: "stream-start", warnings: [] },
          {
            type: "error",
            error: { type: "overloaded_error", message: "Overloaded" },
          },
        ]),
      }),
    })
    const { model, events } = chain(overloaded, answering("groq", "still here"))

    const result = streamText({ model, prompt: "hey", maxRetries: 0 })

    expect(await result.text).toBe("still here")
    expect(events.map((event) => event.reason)).toEqual(["overloaded"])
  })

  it("goes straight to Groq when ANTHROPIC_API_KEY is missing", () => {
    vi.stubEnv("AI_MODEL", "anthropic:claude-haiku-5-5")
    vi.stubEnv("ANTHROPIC_API_KEY", "")
    vi.stubEnv("GROQ_API_KEY", "gsk_test")
    const events: FallbackEvent[] = []

    const selected = getChatModel((event) => events.push(event))

    expect(selected.ids).toEqual(["groq:openai/gpt-oss-120b"])
    expect(selected.model.provider).toBe("groq.chat")
    expect(events).toEqual([
      {
        from: "anthropic:claude-haiku-5-5",
        to: "groq:openai/gpt-oss-120b",
        reason: "missing_key",
      },
    ])
  })

  it("does not fall back on a request Groq would reject too", async () => {
    const groq = answering("groq", "should not run")
    const { model, events } = chain(
      failing(
        "anthropic",
        400,
        "messages: text content blocks must be non-empty"
      ),
      groq
    )
    const errors: unknown[] = []

    const result = streamText({
      model,
      prompt: "hey",
      maxRetries: 0,
      onError: ({ error }) => void errors.push(error),
    })
    await result.consumeStream()

    expect(groq.doStreamCalls).toHaveLength(0)
    expect(events).toEqual([])
    expect(errors).toHaveLength(1)
  })

  it("ends with the chat's error message when both providers fail", async () => {
    const { model, events } = chain(
      failing("anthropic", 529, "Overloaded"),
      failing("groq", 503, "Service unavailable")
    )

    const response = streamText({
      model,
      prompt: "hey",
      maxRetries: 0,
    }).toUIMessageStreamResponse({
      onError: () => "Chat hit a snag. You can reach me at hi@findmalek.com.",
    })

    expect(response.status).toBe(200)
    expect(await response.text()).toContain("Chat hit a snag")
    expect(events.map((event) => event.reason)).toEqual(["overloaded"])
  })
})
