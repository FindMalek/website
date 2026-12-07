"use client"

import { useEffect, useRef, useState } from "react"
import { CheckIcon, RotateCcwIcon, XIcon } from "lucide-react"
import { motion } from "motion/react"

import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

import { Frame } from "./frame"
import { useInViewOnce } from "./use-in-view-once"

interface Case {
  message: string
  expected: string
  // What each prompt version extracts. The candidate regresses on two.
  got: { baseline: string; candidate: string }
}

const CASES: Case[] = [
  {
    message: "Thursday at 10 works for me.",
    expected: "confirmed · Thu 10:00",
    got: {
      baseline: "confirmed · Thu 10:00",
      candidate: "confirmed · Thu 10:00",
    },
  },
  {
    message: "Can we move it to next week?",
    expected: "reschedule requested",
    got: {
      baseline: "reschedule requested",
      candidate: "reschedule requested",
    },
  },
  {
    message: "I accepted another offer, sorry.",
    expected: "withdrawn",
    got: { baseline: "withdrawn", candidate: "confirmed" },
  },
  {
    message: "Yes! See you then.",
    expected: "confirmed · time from thread",
    got: {
      baseline: "confirmed · time from thread",
      candidate: "confirmed · time from thread",
    },
  },
  {
    message: "Call me back tomorrow afternoon.",
    expected: "task · call back tomorrow",
    got: {
      baseline: "task · call back tomorrow",
      candidate: "task · call back tomorrow",
    },
  },
  {
    message: "Who is this?",
    expected: "no action",
    got: { baseline: "no action", candidate: "task · follow up" },
  },
]

type Version = "baseline" | "candidate"

// Pick a prompt version, run the eval set, and watch the gate decide.
export function EvalPlayground() {
  const [version, setVersion] = useState<Version>("candidate")
  const [done, setDone] = useState(-1)
  const [running, setRunning] = useState(false)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current)
    },
    []
  )

  const run = () => {
    if (timer.current) clearInterval(timer.current)
    setDone(-1)
    setRunning(true)
    let i = -1
    timer.current = setInterval(() => {
      i += 1
      setDone(i)
      if (i >= CASES.length - 1) {
        if (timer.current) clearInterval(timer.current)
        setRunning(false)
      }
    }, 380)
  }

  const viewRef = useInViewOnce<HTMLDivElement>(() => run())

  const results = CASES.map((c) => c.got[version] === c.expected)
  const finished = done >= CASES.length - 1 && !running
  const failures = results.filter((ok) => !ok).length

  return (
    <Frame
      caption="Illustrative cases and prompts, not Jobflow data. The idea is real: the same eval sets decided a model change before it shipped."
      hint="Switch versions to rerun"
    >
      <div ref={viewRef} className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="border-glass-border flex gap-0.5 rounded-full border p-1">
            {(["baseline", "candidate"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={version === v}
                onClick={() => {
                  if (v === version && running) return
                  setVersion(v)
                  track("demo-eval-run", { version: v })
                  run()
                }}
                className={cn(
                  "rounded-full px-3 py-1 text-[0.75rem] transition-colors",
                  version === v
                    ? "bg-foreground/10 text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {v === "baseline"
                  ? "Prompt A (baseline)"
                  : "Prompt B (candidate)"}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              track("demo-eval-run", { version })
              run()
            }}
            disabled={running}
            className="bg-foreground text-background flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[0.75rem] font-medium disabled:opacity-60"
          >
            <RotateCcwIcon
              className={running ? "size-3 animate-spin" : "size-3"}
            />
            {running ? "Running…" : "Run evals"}
          </button>
        </div>

        <ul className="mt-4 divide-y divide-[var(--glass-border)] font-mono text-[0.75rem]">
          {CASES.map((c, i) => {
            const shown = i <= done
            const ok = results[i]
            return (
              <li
                key={c.message}
                className="grid grid-cols-[1.25rem_1fr] gap-x-2 py-2.5 sm:grid-cols-[1.25rem_1fr_1fr]"
              >
                <span className="pt-0.5">
                  {shown ? (
                    ok ? (
                      <CheckIcon className="text-signal size-3.5" />
                    ) : (
                      <XIcon className="text-destructive size-3.5" />
                    )
                  ) : (
                    <span className="bg-faint-foreground/40 mt-1 block size-1.5 rounded-full" />
                  )}
                </span>
                <span className="text-foreground/85 font-sans text-[0.8125rem]">
                  &ldquo;{c.message}&rdquo;
                </span>
                <span className="text-muted-foreground col-start-2 sm:col-start-3">
                  {shown ? (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      {ok ? (
                        c.expected
                      ) : (
                        <>
                          <span className="text-destructive">
                            {c.got[version]}
                          </span>
                          <span className="text-faint-foreground">
                            {" "}
                            ≠ {c.expected}
                          </span>
                        </>
                      )}
                    </motion.span>
                  ) : (
                    <span className="text-faint-foreground">
                      expects {c.expected}
                    </span>
                  )}
                </span>
              </li>
            )
          })}
        </ul>

        <div
          aria-live="polite"
          className={cn(
            "mt-4 flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[0.8125rem] transition-colors",
            !finished
              ? "bg-foreground/[0.04] text-muted-foreground"
              : failures
                ? "bg-destructive/10 text-destructive-text"
                : "bg-signal-soft text-signal-text"
          )}
        >
          <span>
            {!finished
              ? "Gate waiting for a run"
              : failures
                ? `Blocked: ${failures} regressions against A`
                : "Gate open: safe to ship"}
          </span>
          {finished && (
            <span className="font-mono text-[0.75rem]">
              {CASES.length - failures}/{CASES.length}
            </span>
          )}
        </div>
      </div>
    </Frame>
  )
}
