import { anthropic } from "@ai-sdk/anthropic"
import { groq } from "@ai-sdk/groq"
import { openai } from "@ai-sdk/openai"
import { createProviderRegistry } from "ai"

import {
  AI_PROVIDER_KEYS,
  DEFAULT_AI_FALLBACK_MODEL,
  DEFAULT_AI_MODEL,
  parseAIModel,
} from "@/config/ai"
import {
  createFallbackModel,
  type FallbackEvent,
  type FallbackReason,
} from "@/lib/ai-fallback"

const registry = createProviderRegistry({ anthropic, groq, openai })

// These won't fix themselves in seconds, so later turns skip the primary for a
// minute instead of paying a failed call (or a 10s timeout) every message.
const STICKY: FallbackReason[] = ["billing", "auth", "model_unavailable"]
const COOL_DOWN_MS = 60_000
const coolingDown = new Map<string, { until: number; reason: FallbackReason }>()

function fallbackModel(primaryId: string) {
  const value = process.env.AI_FALLBACK_MODEL || DEFAULT_AI_FALLBACK_MODEL
  try {
    return parseAIModel(value)
  } catch {
    // A typo here shouldn't take down a working primary.
    console.warn("Ignoring invalid AI_FALLBACK_MODEL")
    return parseAIModel(primaryId)
  }
}

function hasKey(id: string) {
  return !!process.env[AI_PROVIDER_KEYS[parseAIModel(id).provider]]
}

// AI_MODEL first, then AI_FALLBACK_MODEL. A model without its key is skipped;
// with neither key set this throws and the chat answers 503.
export function getChatModel(onFallback?: (event: FallbackEvent) => void) {
  const primary = parseAIModel(process.env.AI_MODEL ?? DEFAULT_AI_MODEL)
  const fallback = fallbackModel(primary.id)
  const chain = [primary, ...(fallback.id === primary.id ? [] : [fallback])]
  const usable = chain.filter((entry) => hasKey(entry.id))
  if (!usable.length) {
    throw new Error(
      `Missing ${[...new Set(chain.map((entry) => AI_PROVIDER_KEYS[entry.provider]))].join(" and ")}`
    )
  }

  const cooling = coolingDown.get(primary.id)
  if (cooling && cooling.until > Date.now() && usable.length > 1) {
    usable.shift()
  }
  const skipped =
    usable[0].id === primary.id
      ? undefined
      : {
          id: primary.id,
          reason: hasKey(primary.id)
            ? (cooling?.reason ?? "missing_key")
            : ("missing_key" as const),
        }
  if (skipped) {
    onFallback?.({ from: skipped.id, to: usable[0].id, reason: skipped.reason })
  }

  return {
    provider: parseAIModel(usable[0].id).provider,
    ids: usable.map((entry) => entry.id),
    model: createFallbackModel({
      models: usable.map((entry) => ({
        id: entry.id,
        model: registry.languageModel(entry.id),
      })),
      skipped,
      onFallback: (event) => {
        if (STICKY.includes(event.reason)) {
          coolingDown.set(event.from, {
            until: Date.now() + COOL_DOWN_MS,
            reason: event.reason,
          })
        }
        onFallback?.(event)
      },
    }),
  }
}
