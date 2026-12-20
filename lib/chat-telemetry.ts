import { trace } from "@opentelemetry/api"
import type { LanguageModelUsage } from "ai"

import { classifyModelError, type FallbackEvent } from "@/lib/ai-fallback"
import { obsEnvironment as environment } from "@/lib/obs-environment"
import type { Persona } from "@/lib/persona"

type Price = {
  input: number
  cacheRead: number
  cacheWrite: number
  output: number
}

// USD per million tokens from each provider's pricing page on 2026-12-02.
export const MODEL_PRICES: Record<string, Price> = {
  "anthropic:claude-haiku-5-5": {
    input: 0.1,
    cacheRead: 0.01,
    cacheWrite: 0.125,
    output: 0.5,
  },
  "groq:openai/gpt-oss-120b": {
    input: 0.33,
    cacheRead: 0.17,
    cacheWrite: 0.33,
    output: 0.71,
  },
  "openai:gpt-4.1-mini": {
    input: 0.4,
    cacheRead: 0.1,
    cacheWrite: 0.4,
    output: 1.6,
  },
}

export function turnCost(modelId: string, usage: LanguageModelUsage) {
  const price = MODEL_PRICES[modelId]
  if (!price || (usage.inputTokens ?? usage.outputTokens) === undefined) {
    return null
  }
  const read = usage.inputTokenDetails.cacheReadTokens ?? 0
  const write = usage.inputTokenDetails.cacheWriteTokens ?? 0
  const fresh =
    usage.inputTokenDetails.noCacheTokens ??
    Math.max(0, (usage.inputTokens ?? 0) - read - write)
  const usd =
    (fresh * price.input +
      read * price.cacheRead +
      write * price.cacheWrite +
      (usage.outputTokens ?? 0) * price.output) /
    1_000_000
  return Math.round(usd * 1e9) / 1e9
}

// Bounded parts keep a long run without "@" linear; the text is up to 2,000 chars.
const EMAIL =
  /[\p{L}\p{N}._%+-]{1,64}@[\p{L}\p{N}-]{1,63}(?:\.[\p{L}\p{N}-]{1,63}){0,8}\.\p{L}{2,24}/gu
const PHONE_CANDIDATE =
  /\+?\(?\p{Nd}[\p{Nd}\s().\u2010-\u2015\u2212-]{6,}\p{Nd}/gu
// Tunisian mobiles have just 8 digits, so years, dates and IPs can look alike.
const NOT_PHONE =
  /^(?:(?:19|20)\d{2}[\s/-]+)+(?:19|20)\d{2}$|^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$|^\d{1,2}[-/.]\d{1,2}[-/.]\d{4}$|^\d{1,3}(?:\.\d{1,3}){3}$/
// Budgets are round on both sides (5000-10000); a dashed phone like 20-123456 isn't.
const RANGE = /^([1-9]\d*00)\s*-\s*([1-9]\d*00)$/

function isRange(text: string) {
  const range = RANGE.exec(text)
  return !!range && Number(range[1]) < Number(range[2])
}

export function maskContact(text: string) {
  return text
    .replace(EMAIL, (email) =>
      email.toLowerCase().endsWith("@findmalek.com") ? email : "[email]"
    )
    .replace(PHONE_CANDIDATE, (match) => {
      const digits = match.match(/\p{Nd}/gu)?.length ?? 0
      const trimmed = match.trim().replace(/[\u2010-\u2015\u2212]/g, "-")
      if (
        digits < 8 ||
        digits > 19 ||
        NOT_PHONE.test(trimmed) ||
        isRange(trimmed)
      ) {
        return match
      }
      return "[phone]"
    })
}

function parseHeaders(value: string | undefined) {
  const headers: Record<string, string> = {}
  for (const pair of value?.split(",") ?? []) {
    const separator = pair.indexOf("=")
    if (separator < 1) continue
    const raw = pair.slice(separator + 1).trim()
    let decoded = raw
    try {
      decoded = decodeURIComponent(raw)
    } catch {}
    headers[pair.slice(0, separator).trim().toLowerCase()] = decoded
  }
  return headers
}

// Reuses the OTLP endpoint and its auth, so the chat log needs no secret of its own.
function ingestTarget() {
  const base = process.env.OTEL_EXPORTER_OTLP_ENDPOINT
  const auth = parseHeaders(
    process.env.OTEL_EXPORTER_OTLP_HEADERS
  ).authorization
  if (!base || !auth) return null
  const stream =
    process.env.OPENOBSERVE_CHAT_STREAM ??
    (environment === "production" ? "website_chat" : "website_chat_preview")
  return { url: `${base.replace(/\/+$/, "")}/${stream}/_json`, auth }
}

function describe(error: unknown) {
  if (error instanceof Error) return `${error.name}: ${error.message}`
  return String(error)
}

// Messages and logged errors can quote what the visitor typed, so GlitchTip gets neither.
export function dropConsoleBreadcrumb<T extends { category?: string }>(
  crumb: T
) {
  return crumb.category === "console" ? null : crumb
}

export function scrub(failure: Failure) {
  const original = failure.error
  const name = original instanceof Error ? original.name : typeof original
  const safe = new Error(
    failure.tool
      ? `${maskContact(failure.tool).slice(0, 64)} tool failed`
      : `chat ${failure.kind} failed`
  )
  safe.name = name
  const frames =
    original instanceof Error
      ? (original.stack ?? "")
          .split("\n")
          .filter((line) => /^\s+at \S.*:\d+:\d+\)?$/.test(line))
      : []
  safe.stack = [`${name}: ${safe.message}`, ...frames].join("\n")
  return safe
}

const FALLBACK_REPORT_MS = 10 * 60_000
const lastFallbackReport = new Map<string, number>()

function providerOf(id: string) {
  return id.slice(0, Math.max(0, id.indexOf(":")))
}

const PAGE = /^\/[A-Za-z0-9/_.~-]{0,119}$/
const LOCALE = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{1,8}){0,2}$/

function sumUsage(usages: LanguageModelUsage[]) {
  const add = (pick: (usage: LanguageModelUsage) => number | undefined) =>
    usages.reduce((total, usage) => total + (pick(usage) ?? 0), 0)
  return {
    inputTokens: add((u) => u.inputTokens),
    inputTokenDetails: {
      noCacheTokens: add((u) => u.inputTokenDetails.noCacheTokens),
      cacheReadTokens: add((u) => u.inputTokenDetails.cacheReadTokens),
      cacheWriteTokens: add((u) => u.inputTokenDetails.cacheWriteTokens),
    },
    outputTokens: add((u) => u.outputTokens),
    outputTokenDetails: {
      textTokens: add((u) => u.outputTokenDetails.textTokens),
      reasoningTokens: add((u) => u.outputTokenDetails.reasoningTokens),
    },
    totalTokens: add((u) => u.totalTokens),
  } satisfies LanguageModelUsage
}

export type Failure = {
  error: unknown
  kind: "provider" | "tool" | "route" | "abort"
  tool?: string
}

export type ChatTurnInfo = {
  conversationId: string
  turn: number | undefined
  page: string | undefined
  persona: Persona | undefined
  locale: string | undefined
  message: string
}

export function startChatTurn(info: ChatTurnInfo) {
  const startedAt = performance.now()
  const timestamp = Date.now()
  const span = trace.getActiveSpan()
  span?.setAttributes({
    "chat.conversation_id": info.conversationId,
    "chat.persona": info.persona ?? "visitor",
    ...(info.turn ? { "chat.turn": info.turn } : {}),
  })
  const traceId = span?.spanContext().traceId

  let model: string | undefined
  let firstTextAt: number | undefined
  let endedAt: number | undefined
  let finishReason: string | undefined
  let usage: LanguageModelUsage | undefined
  let answer = ""
  const tools: { name: string; query?: string; topics?: string }[] = []
  const failures: Failure[] = []
  const fallbacks: FallbackEvent[] = []

  let settle = () => {}
  const settled = new Promise<void>((resolve) => (settle = resolve))
  const end = () => {
    endedAt ??= performance.now()
    settle()
  }

  async function withSentry(
    capture: (
      sentry: typeof import("@sentry/node"),
      scope: import("@sentry/node").Scope
    ) => void
  ) {
    if (!process.env.GLITCHTIP_DSN) return
    try {
      const sentry = await import("@sentry/node")
      if (!sentry.getClient()) return
      sentry.withScope((scope) => {
        scope.setTags({
          conversation_id: info.conversationId,
          ...(info.persona ? { persona: info.persona } : {}),
          ...(traceId ? { trace_id: traceId } : {}),
        })
        capture(sentry, scope)
      })
      await sentry.flush(2000)
    } catch {}
  }

  function report(failure: Failure) {
    return withSentry((sentry, scope) => {
      scope.setLevel(failure.kind === "abort" ? "info" : "error")
      scope.setTags({
        chat_failure: failure.kind,
        fallback_used: fallbacks.length > 0,
        ...(model ? { model, provider: providerOf(model) } : {}),
        ...(failure.kind === "provider"
          ? { reason: classifyModelError(failure.error) ?? "other" }
          : {}),
      })
      if (failure.kind === "abort") sentry.captureMessage("chat.aborted")
      else sentry.captureException(scrub(failure))
    })
  }

  // One issue per failing model and reason, and one event per window, so an
  // empty balance doesn't send an event for every visitor message.
  function reportFallback(event: FallbackEvent) {
    const key = `${event.from}:${event.reason}`
    const now = Date.now()
    if (now - (lastFallbackReport.get(key) ?? -Infinity) < FALLBACK_REPORT_MS) {
      return
    }
    lastFallbackReport.set(key, now)
    return withSentry((sentry, scope) => {
      scope.setLevel("warning")
      scope.setTags({
        provider: providerOf(event.from),
        model: event.from,
        fallback_model: event.to,
        reason: event.reason,
      })
      scope.setFingerprint(["chat.fallback", event.from, event.reason])
      sentry.captureMessage("chat.fallback")
    })
  }

  return {
    setModel(id: string) {
      model = id
    },
    fallback(event: FallbackEvent) {
      fallbacks.push(event)
      model = event.to
    },
    get fallbackReason() {
      return fallbacks[0]?.reason
    },
    onChunk(chunk: { type: string; [key: string]: unknown }) {
      if (chunk.type === "text-start" && answer && !answer.endsWith("\n")) {
        answer += "\n\n"
      } else if (
        chunk.type === "text-delta" &&
        typeof chunk.text === "string"
      ) {
        firstTextAt ??= performance.now()
        answer += chunk.text
      } else if (chunk.type === "tool-call") {
        const input = chunk.input
        tools.push({
          name: maskContact(String(chunk.toolName)).slice(0, 64),
          ...(typeof input === "object" &&
          input &&
          "query" in input &&
          typeof input.query === "string"
            ? { query: maskContact(input.query) }
            : {}),
          ...(typeof input === "object" &&
          input &&
          "topics" in input &&
          Array.isArray(input.topics)
            ? { topics: maskContact(input.topics.join(",")).slice(0, 200) }
            : {}),
        })
      } else if (chunk.type === "tool-error") {
        failures.push({
          kind: "tool",
          tool: String(chunk.toolName),
          error: chunk.error,
        })
      }
    },
    // onStepError and onError can both see the same provider error.
    onError(error: unknown) {
      if (!failures.some((failure) => failure.error === error)) {
        failures.push({ kind: "provider", error })
      }
      end()
    },
    onEnd(event: { finishReason: string; totalUsage: LanguageModelUsage }) {
      finishReason = event.finishReason
      usage = event.totalUsage
      // A dropped provider stream ends as "interrupted" without any error.
      const broken = ["error", "interrupted"].includes(event.finishReason)
      if (broken && !failures.some((failure) => failure.kind === "provider")) {
        failures.push({
          kind: "provider",
          error: new Error(`stream ended: ${event.finishReason}`),
        })
      }
      end()
    },
    onAbort(event: { steps: { usage: LanguageModelUsage }[] }) {
      finishReason = "aborted"
      // A step cut off mid-stream has no usage: unknown cost, not zero.
      if (event.steps.length) {
        usage = sumUsage(event.steps.map((step) => step.usage))
      }
      failures.push({ kind: "abort", error: null })
      end()
    },
    fail(error: unknown) {
      failures.push({ kind: "route", error })
      end()
    },
    // Runs from after(), so the callbacks have fired; the timeout is a backstop.
    async flush() {
      await Promise.race([
        settled,
        new Promise((resolve) => setTimeout(resolve, 5000)),
      ])
      const errors = failures.filter((failure) => failure.kind !== "abort")
      const cost = model && usage ? turnCost(model, usage) : null
      const record = {
        _timestamp: timestamp * 1000,
        environment,
        conversation_id: info.conversationId,
        turn: info.turn,
        page: info.page && PAGE.test(info.page) ? info.page : undefined,
        persona: info.persona ?? "visitor",
        locale:
          info.locale && LOCALE.test(info.locale) ? info.locale : undefined,
        message: maskContact(info.message),
        answer: maskContact(answer),
        tool_names: tools.map((tool) => tool.name).join(","),
        tool_calls: tools.length ? JSON.stringify(tools) : undefined,
        model,
        fallback_from: fallbacks[0]?.from,
        fallback_reason:
          fallbacks.map((event) => event.reason).join(",") || undefined,
        input_tokens: usage?.inputTokens,
        output_tokens: usage?.outputTokens,
        cache_read_tokens: usage?.inputTokenDetails.cacheReadTokens,
        cache_write_tokens: usage?.inputTokenDetails.cacheWriteTokens,
        reasoning_tokens: usage?.outputTokenDetails.reasoningTokens,
        cost_usd: cost,
        ttft_ms: firstTextAt ? Math.round(firstTextAt - startedAt) : undefined,
        latency_ms: Math.round((endedAt ?? performance.now()) - startedAt),
        finish_reason: finishReason ?? (errors.length ? "error" : "unknown"),
        failed: errors.length > 0,
        error: errors.length
          ? maskContact(
              errors
                .map(
                  (failure) =>
                    (failure.tool ? `${failure.tool}: ` : "") +
                    describe(failure.error)
                )
                .join(" | ")
            ).slice(0, 500)
          : undefined,
        error_kind: errors.length
          ? [...new Set(errors.map((failure) => failure.kind))].join(",")
          : undefined,
        trace_id: traceId,
      }

      console.info("chat.usage", {
        model,
        inputTokens: record.input_tokens,
        outputTokens: record.output_tokens,
        cacheReadTokens: record.cache_read_tokens,
        cacheWriteTokens: record.cache_write_tokens,
        costUsd: cost,
      })

      await Promise.all([
        send(record),
        ...fallbacks.map(reportFallback),
        ...failures.map(report),
      ])
    },
  }
}

async function send(record: Record<string, unknown>) {
  const target = ingestTarget()
  if (!target) return
  try {
    const response = await fetch(target.url, {
      method: "POST",
      headers: {
        Authorization: target.auth,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([record]),
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
  } catch (error) {
    console.warn("chat.log failed:", describe(error))
  }
}
