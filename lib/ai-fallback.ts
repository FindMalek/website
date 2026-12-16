import { SpanStatusCode, trace, type Span } from "@opentelemetry/api"
import { APICallError, LoadAPIKeyError, type createProviderRegistry } from "ai"

type LanguageModelV4 = ReturnType<
  ReturnType<typeof createProviderRegistry>["languageModel"]
>
type CallOptions = Parameters<LanguageModelV4["doStream"]>[0]
type StreamResult = Awaited<ReturnType<LanguageModelV4["doStream"]>>
type StreamPart =
  StreamResult["stream"] extends ReadableStream<infer P> ? P : never
type FinishPart = Extract<StreamPart, { type: "finish" }>

export type FallbackReason =
  | "missing_key"
  | "billing"
  | "auth"
  | "model_unavailable"
  | "rate_limit"
  | "overloaded"
  | "server_error"
  | "timeout"
  | "network"

export type FallbackEvent = {
  from: string
  to: string
  reason: FallbackReason
}

export type ChainedModel = { id: string; model: LanguageModelV4 }

// Anthropic answers an empty balance or a reached spend limit with a plain 400.
const BILLING =
  /credit balance|billing|purchase credits|insufficient[_ ]quota|usage limits?|spend(?:ing)? limit|regain access/i

function field(error: object, key: string) {
  return key in error ? (error as Record<string, unknown>)[key] : undefined
}

// Only failures that are about the primary provider itself. A bad request or
// an oversized prompt would fail the same way on the fallback, so it doesn't count.
export function classifyModelError(error: unknown): FallbackReason | null {
  if (!error || typeof error !== "object") return null
  const name = error instanceof Error ? error.name : ""
  const message = error instanceof Error ? error.message : ""
  if (LoadAPIKeyError.isInstance(error)) return "missing_key"
  if (name === "TimeoutError") return "timeout"

  const type = field(error, "type")
  const status = field(error, "statusCode")
  if (type === "billing_error" || status === 402) return "billing"
  if (status === 400 && BILLING.test(message)) return "billing"
  if (status === 401 || status === 403) return "auth"
  if (status === 404) return "model_unavailable"
  if (status === 408 || type === "timeout_error") return "timeout"
  if (status === 429) return "rate_limit"
  if (status === 529 || type === "overloaded_error") return "overloaded"
  if (typeof status === "number" && status >= 500) return "server_error"
  // The SDK turns fetch failures into an APICallError with no status.
  if (APICallError.isInstance(error) && status === undefined) return "network"
  if (name === "TypeError" && /fetch failed/i.test(message)) return "network"
  return null
}

const SETUP_PARTS = new Set([
  "stream-start",
  "response-metadata",
  "ping",
  "raw",
])

const tracer = trace.getTracer("website-chat")

function splitId(id: string) {
  const separator = id.indexOf(":")
  return { provider: id.slice(0, separator), model: id.slice(separator + 1) }
}

const ended = new WeakSet<Span>()

function endSpan(
  span: Span,
  startedAt: number,
  outcome: {
    finish?: FinishPart
    reason?: FallbackReason | null
    error?: unknown
    aborted?: boolean
  }
) {
  // cancel() and an in-flight pull() can both get here.
  if (ended.has(span)) return
  ended.add(span)
  span.setAttribute(
    "chat.latency_ms",
    Math.round(performance.now() - startedAt)
  )
  const usage = outcome.finish?.usage
  if (usage?.inputTokens.total !== undefined) {
    span.setAttribute("gen_ai.usage.input_tokens", usage.inputTokens.total)
  }
  if (usage?.outputTokens.total !== undefined) {
    span.setAttribute("gen_ai.usage.output_tokens", usage.outputTokens.total)
  }
  if (outcome.finish) {
    span.setAttribute(
      "chat.finish_reason",
      String(outcome.finish.finishReason.unified)
    )
  }
  // A visitor closing the tab isn't a provider failure.
  if (outcome.aborted) span.setAttribute("chat.aborted", true)
  else if (outcome.error !== undefined) {
    span.setAttribute("chat.failure_reason", outcome.reason ?? "other")
    span.setStatus({
      code: SpanStatusCode.ERROR,
      message: outcome.reason ?? "other",
    })
  }
  span.end()
}

type Options = {
  models: ChainedModel[]
  // Set when the primary was skipped before any call, e.g. its key is missing.
  skipped?: { id: string; reason: FallbackReason }
  // The primary has this long to send its first token before we move on.
  firstTokenTimeoutMs?: number
  onFallback?: (event: FallbackEvent) => void
}

// One model for streamText that tries each model in order. A model is only
// left behind if it fails before its first token; once one answers, later
// steps of the same turn stay on it. Errors after the first token pass through.
export function createFallbackModel({
  models,
  skipped,
  firstTokenTimeoutMs = 10_000,
  onFallback,
}: Options): LanguageModelV4 {
  let active = 0
  const fallbackUsed = () => active > 0 || !!skipped

  async function attempt(index: number, options: CallOptions) {
    const entry = models[index]
    const { provider, model } = splitId(entry.id)
    const span = tracer.startSpan("chat.model_call", {
      attributes: {
        "gen_ai.provider.name": provider,
        "gen_ai.request.model": model,
        "chat.model_id": entry.id,
        "chat.fallback_used": fallbackUsed(),
        ...(index > 0
          ? { "chat.fallback_from": models[index - 1].id }
          : skipped
            ? { "chat.fallback_from": skipped.id }
            : {}),
      },
    })
    const startedAt = performance.now()

    const controller = new AbortController()
    const parent = options.abortSignal
    const forwardAbort = () => controller.abort(parent?.reason)
    if (parent?.aborted) forwardAbort()
    parent?.addEventListener("abort", forwardAbort, { once: true })
    const cleanup = () => parent?.removeEventListener("abort", forwardAbort)

    const isLast = index === models.length - 1
    let timedOut = false
    const timer = isLast
      ? undefined
      : setTimeout(() => {
          timedOut = true
          controller.abort()
        }, firstTokenTimeoutMs)

    let reader: ReadableStreamDefaultReader<StreamPart> | undefined
    const buffered: StreamPart[] = []
    try {
      const result = await entry.model.doStream({
        ...options,
        abortSignal: controller.signal,
      })
      reader = result.stream.getReader()
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        if (value.type === "error") throw value.error
        buffered.push(value)
        if (!SETUP_PARTS.has(value.type)) break
      }
      clearTimeout(timer)
      span.setAttribute(
        "chat.ttft_ms",
        Math.round(performance.now() - startedAt)
      )

      const source = reader
      let finish: FinishPart | undefined
      let streamError: unknown
      const stream = new ReadableStream<StreamPart>({
        start(out) {
          for (const part of buffered) out.enqueue(part)
        },
        async pull(out) {
          try {
            const { done, value } = await source.read()
            if (done) {
              cleanup()
              endSpan(span, startedAt, {
                finish,
                ...(streamError !== undefined
                  ? {
                      error: streamError,
                      reason: classifyModelError(streamError),
                    }
                  : {}),
              })
              out.close()
              return
            }
            if (value.type === "finish") finish = value
            if (value.type === "error") streamError ??= value.error
            out.enqueue(value)
          } catch (error) {
            cleanup()
            endSpan(span, startedAt, {
              error,
              reason: classifyModelError(error),
              aborted: parent?.aborted,
            })
            out.error(error)
          }
        },
        cancel(reason) {
          cleanup()
          endSpan(span, startedAt, { finish })
          return source.cancel(reason)
        },
      })
      return { ...result, stream }
    } catch (thrown) {
      clearTimeout(timer)
      cleanup()
      reader?.cancel().catch(() => {})
      const error = timedOut
        ? Object.assign(new Error(`${entry.id} sent no token in time`), {
            name: "TimeoutError",
          })
        : thrown
      endSpan(span, startedAt, {
        error,
        reason: classifyModelError(error),
        aborted: parent?.aborted,
      })
      throw error
    }
  }

  const wrapper: LanguageModelV4 = {
    specificationVersion: "v4",
    // Read per call by the AI SDK's own spans, so later steps show the model in use.
    get provider() {
      return models[active].model.provider
    },
    get modelId() {
      return models[active].model.modelId
    },
    get supportedUrls() {
      return models[active].model.supportedUrls
    },
    // The chat only streams, so only doStream falls back.
    async doGenerate(options) {
      return models[active].model.doGenerate(options)
    },
    async doStream(options) {
      for (;;) {
        try {
          return await attempt(active, options)
        } catch (error) {
          const reason = classifyModelError(error)
          const last = active === models.length - 1
          if (!reason || last || options.abortSignal?.aborted) throw error
          const from = models[active].id
          active += 1
          onFallback?.({ from, to: models[active].id, reason })
        }
      }
    },
  }
  return wrapper
}
