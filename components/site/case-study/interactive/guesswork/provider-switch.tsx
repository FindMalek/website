"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"

import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

import { Frame } from "../frame"

const PROVIDERS = [
  {
    id: "typesafe",
    label: "TypeSafe",
    runs: "Jev, the purpose-built model",
    request: `client.ask({
  state,
  questions: {
    completion: choice(ids),
    has_completion: noul(),
  },
})`,
  },
  {
    id: "cloudflare",
    label: "Cloudflare",
    runs: "the same Jev model, on Workers AI",
    request: `POST /client/v4/accounts/{id}/ai/run
{
  "model": "typesafe/jev",
  "input": { "state", "questions" }
}`,
  },
  {
    id: "anthropic",
    label: "Anthropic",
    runs: "a Claude model standing in for Jev",
    request: `POST /v1/messages
{
  "model": "claude-…",
  "messages": [{ "role": "user", "content": … }],
  "output_config": {
    "format": { "type": "json_schema", "schema": … }
  }
}`,
  },
  {
    id: "groq",
    label: "Groq",
    runs: "an open model on Groq's hardware",
    request: `POST /openai/v1/chat/completions
{
  "model": "…",
  "messages": [ … ],
  "response_format": {
    "type": "json_schema", …
  }
}`,
  },
] as const

// Each provider only swaps the HTTP client's fetch: the request is
// translated out, the answer translated back, and the rest of the code
// keeps seeing one shape.
export function ProviderSwitch() {
  const [id, setId] = useState<(typeof PROVIDERS)[number]["id"]>("typesafe")
  const provider = PROVIDERS.find((p) => p.id === id)!

  return (
    <Frame
      caption="Requests simplified from src/cloudflare.ts, src/anthropic.ts and src/groq.ts. Retries, timeouts and logging don't know which one is active."
      hint="Switch provider"
    >
      <div className="p-4 sm:p-5">
        <div
          role="tablist"
          className="border-glass-border flex flex-wrap gap-0.5 rounded-full border p-1 sm:inline-flex"
        >
          {PROVIDERS.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={p.id === id}
              onClick={() => {
                setId(p.id)
                track("demo-guesswork-provider", { provider: p.id })
              }}
              className={cn(
                "relative rounded-full px-3 py-1 text-[0.75rem] transition-colors",
                p.id === id
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {p.id === id && (
                <motion.span
                  layoutId="provider-pill"
                  className="bg-foreground/10 absolute inset-0 rounded-full"
                />
              )}
              <span className="relative">{p.label}</span>
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-col gap-2">
          <div className="min-h-[9.5rem] min-w-0 rounded-xl bg-[#0b0d10] p-3.5">
            <p className="mb-2 font-mono text-[0.625rem] text-[#6b7280]">
              {provider.runs}
            </p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.pre
                key={provider.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="whitespace-pre-wrap break-words font-mono text-[0.6875rem] leading-relaxed text-[#c0caf5]"
              >
                {provider.request}
              </motion.pre>
            </AnimatePresence>
          </div>
          <span
            aria-hidden
            className="text-signal text-center font-mono text-[0.75rem]"
          >
            ↓ translated back to one shape
          </span>
          <div className="border-signal/40 rounded-xl border p-3.5">
            <p className="text-faint-foreground mb-2 font-mono text-[0.625rem]">
              what the rest of the code sees
            </p>
            <pre className="whitespace-pre-wrap font-mono text-[0.6875rem] leading-relaxed">{`{ model, answers: { completion, has_completion }, usage }`}</pre>
          </div>
        </div>
      </div>
    </Frame>
  )
}
