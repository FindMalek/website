"use client"

import { useRef, useState } from "react"

import { cn } from "@/lib/utils"

import { Frame } from "@/components/site/case-study/interactive/frame"

import {
  Segmented,
  StableText,
  StepControls,
  useStepper,
  useTrackOnce,
} from "./stepper"

type Order = "after" | "before"

interface Beat {
  spotify: number
  ledger: number
  label: string
  note: string
  tone?: "crash" | "bad" | "good"
}

const BEATS: Record<Order, Beat[]> = {
  after: [
    {
      spotify: 3,
      ledger: 3,
      label: "check",
      note: "3 adds in the last 24 h, budget is 4. Go.",
    },
    {
      spotify: 4,
      ledger: 3,
      label: "click",
      note: "The worker clicks “Add user”. Spotify counts it.",
    },
    {
      spotify: 4,
      ledger: 3,
      label: "crash",
      tone: "crash",
      note: "A deploy kills the worker before it writes the ledger row.",
    },
    {
      spotify: 4,
      ledger: 3,
      label: "drift",
      tone: "bad",
      note: "Spotify says 4, the ledger says 3. It thinks it has budget it doesn't.",
    },
    {
      spotify: 5,
      ledger: 4,
      label: "next add",
      tone: "bad",
      note: "The next add passes the check (3 < 4) and quietly spends the 5th, the margin. One more drift and it's a 429.",
    },
  ],
  before: [
    {
      spotify: 3,
      ledger: 3,
      label: "check",
      note: "3 adds in the last 24 h, budget is 4. Go.",
    },
    {
      spotify: 3,
      ledger: 4,
      label: "write",
      note: "The ledger row is written first.",
    },
    {
      spotify: 3,
      ledger: 4,
      label: "crash",
      tone: "crash",
      note: "A deploy kills the worker before it clicks “Add user”.",
    },
    {
      spotify: 3,
      ledger: 4,
      label: "drift",
      tone: "good",
      note: "The ledger says 4, Spotify says 3. One unit wasted, and it comes back when the window rolls.",
    },
    {
      spotify: 3,
      ledger: 4,
      label: "next add",
      tone: "good",
      note: "The next add waits for the window. The margin is never touched.",
    },
  ],
}

const NOTES = [...BEATS.after, ...BEATS.before].map((b) => b.note)
const NOTE_CLASS = "border-l-2 pl-3 text-[0.8125rem] leading-relaxed"

function Counter({
  name,
  value,
  over,
}: {
  name: string
  value: number
  over: boolean
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-muted-foreground text-[0.75rem]">{name}</span>
        <span className="font-display text-[1.25rem] tabular-nums leading-none">
          {value}
        </span>
      </div>
      <ol className="grid grid-cols-5 gap-1">
        {Array.from({ length: 5 }, (_, i) => (
          <li
            key={i}
            className={cn(
              "h-2.5 rounded-full transition-colors duration-300",
              i < value
                ? i === 4 && over
                  ? "bg-destructive"
                  : "bg-signal"
                : i === 4
                  ? "bg-[repeating-linear-gradient(135deg,transparent_0_3px,color-mix(in_oklch,var(--foreground)_12%,transparent)_3px_4px)]"
                  : "bg-foreground/[0.07]"
            )}
          />
        ))}
      </ol>
    </div>
  )
}

// What a crash between the click and the ledger insert does, in each order.
export function LedgerOrder() {
  const [order, setOrder] = useState<Order>("after")
  const beats = BEATS[order]
  const root = useRef<HTMLDivElement>(null)
  const stepper = useStepper(root, beats.length, 2200)
  const trackOnce = useTrackOnce("demo-blog-ledger-order")
  const beat = beats[stepper.step]

  return (
    <Frame
      caption="Simulation of sonaraem#409. Spotify's hard limit is 5 adds a day; the ledger budgets 4."
      hint="Flip the order"
    >
      <div ref={root} className="flex flex-col gap-5 p-4 sm:p-5">
        <Segmented
          label="When the ledger row is written"
          value={order}
          onChange={(next) => {
            trackOnce("order")
            setOrder(next)
            stepper.reset()
          }}
          options={[
            { value: "after", label: "Ledger after the click" },
            { value: "before", label: "Ledger before (#414)" },
          ]}
        />

        <ol className="grid grid-cols-5 gap-1">
          {beats.map((b, i) => (
            <li key={b.label}>
              <button
                type="button"
                onClick={() => {
                  trackOnce("beat")
                  stepper.go(i)
                }}
                aria-current={i === stepper.step ? "step" : undefined}
                className={cn(
                  "w-full rounded-md border py-1.5 font-mono text-[0.625rem] transition-colors",
                  i === stepper.step
                    ? b.tone === "crash"
                      ? "border-destructive text-destructive"
                      : "border-signal text-foreground bg-signal-soft"
                    : i < stepper.step
                      ? "border-glass-border text-muted-foreground"
                      : "border-glass-border text-faint-foreground border-dashed"
                )}
              >
                {b.label}
              </button>
            </li>
          ))}
        </ol>

        <div className="grid gap-4 sm:grid-cols-2">
          <Counter
            name="Spotify's count"
            value={beat.spotify}
            over={beat.spotify >= 5}
          />
          <Counter name="My ledger" value={beat.ledger} over={false} />
        </div>

        <StableText texts={NOTES} className={NOTE_CLASS}>
          <p
            aria-live="polite"
            className={cn(
              NOTE_CLASS,
              beat.tone === "crash" || beat.tone === "bad"
                ? "border-destructive"
                : "border-signal"
            )}
          >
            {beat.note}
          </p>
        </StableText>

        <div className="border-glass-border -mx-4 -mb-4 flex items-center justify-between border-t px-3 py-2 sm:-mx-5 sm:-mb-5">
          <StepControls stepper={stepper} label="beat" onAction={trackOnce} />
          <span className="text-faint-foreground text-[0.6875rem]">
            {order === "after" ? "undercounts: unsafe" : "overcounts: safe"}
          </span>
        </div>
      </div>
    </Frame>
  )
}
