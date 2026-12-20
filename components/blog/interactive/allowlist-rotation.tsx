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

type Mode = "v1" | "v2"

interface Job {
  user: string
  type: "refresh" | "export" | "sync"
  priority?: number
  detail?: string
}

interface Step {
  t: number
  seats: string[]
  adds: number[]
  removes: number[]
  queue: Job[]
  batch?: string
  tone?: "wait" | "error"
  note: string
}

const at = (day: number, h: number, m: number) => (day - 1) * 1440 + h * 60 + m
const WINDOW = 1440

function script(first: Omit<Step, "tone" | "batch">) {
  const steps: Step[] = []
  let current: Step = first
  steps.push(current)
  return {
    steps,
    next(patch: Partial<Step> & { note: string }) {
      current = { ...current, batch: undefined, tone: undefined, ...patch }
      steps.push(current)
      return current
    },
    get now() {
      return current
    },
  }
}

function without(queue: Job[], user: string) {
  return queue.filter((job) => job.user !== user)
}

// v1: every login, reconnect and sync spent its own add. Times and accounts
// are illustrative; the 429 and its message are what the dashboard showed.
function buildV1() {
  const s = script({
    t: at(1, 13, 0),
    seats: ["T"],
    adds: [at(1, 13, 0)],
    removes: [],
    queue: [],
    note: "v1. A test login needs a seat, so the worker adds the test account. That's one add.",
  })
  const visit = (user: string, t: number, note: string) => {
    s.next({ t, seats: [user], adds: [...s.now.adds, t], note })
    s.next({
      t: t + 5,
      seats: [],
      removes: [...s.now.removes, t + 5],
      note: "Done, removed. The seat is free again, but the add is spent.",
    })
  }
  s.next({
    t: at(1, 13, 5),
    seats: [],
    removes: [at(1, 13, 5)],
    note: "Done, removed. The seat is free again, but the add is spent.",
  })
  visit("A", at(1, 13, 20), "A background sync for A: add, sync, remove.")
  visit("T", at(1, 13, 40), "I reconnect a test account. Another add.")
  visit("B", at(1, 14, 10), "A background sync for B.")
  visit("T", at(1, 14, 30), "One more test login. That's 5 adds today.")
  s.next({
    t: at(1, 15, 0),
    tone: "error",
    queue: [{ user: "C", type: "sync" }],
    note: "C's sync needs a seat. Every seat is free, and “Add user” still comes back 429: “You can't add more than 5 users to an App in a 24 hour period.”",
  })
  return s.steps
}

// v2, following rotation-dispatcher.ts in sonaraem#414. Friends and times are
// illustrative; the rules (priorities, consolidation, ledger before the
// click, budget of 4) are the real ones.
function buildV2() {
  const s = script({
    t: at(1, 7, 0),
    seats: [],
    adds: [],
    removes: [],
    queue: [
      { user: "A", type: "refresh", priority: 10 },
      { user: "B", type: "refresh", priority: 10 },
    ],
    note: "07:00, the daily scanner. A and B went 21 days without a visit, so each gets a refresh job. Priority 10: nobody is watching.",
  })
  s.next({
    t: at(1, 7, 10),
    queue: [...s.now.queue, { user: "B", type: "export", priority: 20 }],
    note: "B clicks export. Priority 20, because someone is waiting.",
  })
  s.next({
    t: at(1, 7, 15),
    batch: "B",
    note: "Cron tick. The head job is B's export, and B's queued refresh comes along. One visit for both.",
  })
  s.next({
    t: at(1, 7, 15),
    batch: "B",
    seats: ["B"],
    adds: [at(1, 7, 15)],
    note: "Ledger row first, then the Playwright worker adds B in the dashboard.",
  })
  s.next({
    t: at(1, 7, 16),
    seats: [],
    removes: [at(1, 7, 16)],
    queue: without(s.now.queue, "B"),
    note: "Sync and export done. Ledger row, then remove. B's next refresh is due in 21 days, whichever job brought them in.",
  })
  s.next({
    t: at(1, 7, 30),
    batch: "A",
    seats: ["A"],
    adds: [...s.now.adds, at(1, 7, 30)],
    note: "Next tick: A's refresh. Added, synced.",
  })
  s.next({
    t: at(1, 7, 31),
    seats: [],
    removes: [...s.now.removes, at(1, 7, 31)],
    queue: without(s.now.queue, "A"),
    note: "A removed. 2 adds and 2 removes spent.",
  })
  s.next({
    t: at(1, 9, 0),
    queue: [{ user: "C", type: "export", priority: 20, detail: "1 playlist" }],
    note: "C asks for an export.",
  })
  s.next({
    t: at(1, 9, 5),
    queue: [{ user: "C", type: "export", priority: 20, detail: "2 playlists" }],
    note: "C asks for a second playlist. It merges into the queued export instead of opening a new job.",
  })
  s.next({
    t: at(1, 9, 15),
    batch: "C",
    seats: ["C"],
    adds: [...s.now.adds, at(1, 9, 15)],
    note: "C's visit: added, both playlists exported.",
  })
  s.next({
    t: at(1, 9, 16),
    seats: [],
    removes: [...s.now.removes, at(1, 9, 16)],
    queue: [],
    note: "C removed.",
  })
  s.next({
    t: at(1, 12, 40),
    seats: ["D"],
    adds: [...s.now.adds, at(1, 12, 40)],
    queue: [{ user: "D", type: "refresh", detail: "initial" }],
    note: "D signs in for the first time. The sign-in gate takes the advisory lock, counts 0 of 4 seats taken and adds D before OAuth. The first sync is queued.",
  })
  s.next({
    t: at(1, 12, 45),
    batch: "D",
    note: "Tick: D is already on the list, so there's no second add. The sync runs.",
  })
  s.next({
    t: at(1, 12, 46),
    seats: [],
    removes: [...s.now.removes, at(1, 12, 46)],
    queue: [],
    note: "D removed. That's 4 adds and 4 removes: the whole usable budget for 24 hours.",
  })
  s.next({
    t: at(1, 15, 0),
    queue: [{ user: "E", type: "export", priority: 20 }],
    note: "E asks for an export.",
  })
  s.next({
    t: at(1, 15, 15),
    batch: "E",
    tone: "wait",
    note: "Tick: 4 adds in the last 24 hours. The job is requeued 10 minutes out, retry count untouched. Waiting, not failing.",
  })
  s.next({
    t: at(2, 7, 30),
    batch: "E",
    note: "Day 2, 07:30. B's add from 07:15 yesterday has left the window, so 3 of 4 are in use.",
  })
  s.next({
    t: at(2, 7, 30),
    batch: "E",
    seats: ["E"],
    adds: [...s.now.adds, at(2, 7, 30)],
    note: "E added, export runs.",
  })
  s.next({
    t: at(2, 7, 31),
    seats: [],
    removes: [...s.now.removes, at(2, 7, 31)],
    queue: [],
    note: "E removed. Five visits, and the 5th add of any day was never touched.",
  })
  return s.steps
}

const SCRIPTS: Record<Mode, Step[]> = { v1: buildV1(), v2: buildV2() }
const NOTES = [...SCRIPTS.v1, ...SCRIPTS.v2].map((step) => step.note)
const NOTE_CLASS = "border-l-2 pl-3 text-[0.8125rem] leading-relaxed"

const clock = (t: number) => {
  const day = Math.floor(t / 1440) + 1
  const h = Math.floor((t % 1440) / 60)
  const m = t % 60
  return `Day ${day} · ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
}

const hhmm = (t: number) => clock(t).slice(-5)

function Meter({
  label,
  times,
  now,
  mode,
  overflow,
}: {
  label: string
  times: number[]
  now: number
  mode: Mode
  overflow?: boolean
}) {
  const inWindow = times.filter((t) => t >= now - WINDOW)
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-muted-foreground text-[0.75rem]">{label}</span>
        <span className="text-faint-foreground font-mono text-[0.6875rem] tabular-nums">
          {inWindow.length}/{mode === "v2" ? "4 + 1 margin" : "5"}
        </span>
      </div>
      <ol className="grid grid-cols-5 gap-1">
        {Array.from({ length: 5 }, (_, i) => {
          const time = inWindow[i]
          const margin = mode === "v2" && i === 4
          return (
            <li
              key={i}
              className={cn(
                "grid h-7 place-items-center rounded-md border font-mono text-[0.625rem] tabular-nums transition-colors",
                time !== undefined
                  ? "border-signal/40 bg-signal-soft text-foreground"
                  : "border-glass-border text-faint-foreground",
                margin &&
                  time === undefined &&
                  "bg-[repeating-linear-gradient(135deg,transparent_0_4px,color-mix(in_oklch,var(--foreground)_7%,transparent)_4px_5px)]",
                overflow && i === 4 && "border-destructive/60"
              )}
            >
              {time !== undefined ? hhmm(time) : margin ? "margin" : ""}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

// Spotify dev-mode allowlist: v1 (one add per login or sync) against v2
// (ledger, consolidated visits, 4 of 5 per day), replayed step by step.
export function AllowlistRotation() {
  const [mode, setMode] = useState<Mode>("v2")
  const steps = SCRIPTS[mode]
  const root = useRef<HTMLDivElement>(null)
  const stepper = useStepper(root, steps.length, 2600)
  const trackOnce = useTrackOnce("demo-blog-allowlist")
  const step = steps[Math.min(stepper.step, steps.length - 1)]
  const seatCount = mode === "v2" ? 4 : 5

  return (
    <Frame
      caption="Simulation with made-up friends and times. The limits, priorities and order of operations follow the v1 notes and the v2 code."
      hint="Step or play"
    >
      <div ref={root} className="flex flex-col gap-5 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented
            label="Version"
            value={mode}
            onChange={(next) => {
              trackOnce("mode")
              setMode(next)
              stepper.reset()
            }}
            options={[
              { value: "v1", label: "v1: add per login" },
              { value: "v2", label: "v2: visits + ledger" },
            ]}
          />
          <span className="font-mono text-[0.75rem] tabular-nums">
            {clock(step.t)}
          </span>
        </div>

        <div>
          <p className="eyebrow mb-2">Allowlist, 5 seats</p>
          <ul className="grid grid-cols-5 gap-1.5">
            {mode === "v2" && (
              <li className="border-glass-border bg-foreground/[0.04] text-muted-foreground flex h-12 flex-col items-center justify-center rounded-lg border text-[0.6875rem]">
                <span className="font-medium">admin</span>
                <span className="text-faint-foreground text-[0.625rem]">
                  never moves
                </span>
              </li>
            )}
            {Array.from({ length: seatCount }, (_, i) => {
              const who = step.seats[i]
              return (
                <li
                  key={i}
                  className={cn(
                    "font-display grid h-12 place-items-center rounded-lg border text-[1.25rem] transition-colors duration-300",
                    who
                      ? "border-signal bg-signal-soft text-foreground"
                      : "border-glass-border text-faint-foreground border-dashed"
                  )}
                >
                  {who ?? (
                    <span className="font-sans text-[0.625rem]">free</span>
                  )}
                </li>
              )
            })}
          </ul>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Meter
            label={
              mode === "v2" ? "Adds in ledger, last 24 h" : "Adds, last 24 h"
            }
            times={step.adds}
            now={step.t}
            mode={mode}
            overflow={step.tone === "error"}
          />
          <div className="grid">
            <div
              aria-hidden={mode !== "v2"}
              className={cn("[grid-area:1/1]", mode !== "v2" && "invisible")}
            >
              <Meter
                label="Removes in ledger, last 24 h"
                times={step.removes}
                now={step.t}
                mode="v2"
              />
            </div>
            {mode === "v1" && (
              <p className="text-faint-foreground self-end text-[0.75rem] leading-snug [grid-area:1/1]">
                No ledger in v1. The app only learns the count from a 429.
              </p>
            )}
          </div>
        </div>

        <div>
          <p className="eyebrow mb-2">Job queue</p>
          <ul className="flex min-h-[5.5rem] flex-wrap content-start gap-1.5 sm:min-h-7">
            {step.queue.length === 0 && (
              <li className="text-faint-foreground text-[0.75rem] leading-7">
                empty
              </li>
            )}
            {step.queue.map((job) => (
              <li
                key={`${job.user}-${job.type}`}
                className={cn(
                  "flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[0.6875rem] transition-colors",
                  step.batch === job.user
                    ? step.tone === "wait"
                      ? "border-foreground/30 bg-foreground/[0.06]"
                      : "border-signal bg-signal-soft"
                    : "border-glass-border"
                )}
              >
                <span className="font-semibold">{job.user}</span>
                <span className="text-muted-foreground">
                  {job.type}
                  {job.detail ? `, ${job.detail}` : ""}
                </span>
                {job.priority !== undefined && (
                  <span className="text-faint-foreground font-mono">
                    p{job.priority}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <StableText texts={NOTES} className={NOTE_CLASS}>
          <p
            aria-live="polite"
            className={cn(
              NOTE_CLASS,
              step.tone === "error"
                ? "border-destructive text-foreground"
                : step.tone === "wait"
                  ? "border-foreground/30 text-foreground/85"
                  : "border-signal text-foreground/85"
            )}
          >
            {step.note}
          </p>
        </StableText>

        <div className="border-glass-border -mx-4 -mb-4 flex items-center justify-between border-t px-3 py-2 sm:-mx-5 sm:-mb-5">
          <StepControls stepper={stepper} label="event" onAction={trackOnce} />
          <span className="text-faint-foreground text-[0.6875rem]">
            {mode === "v2" ? "cron every 15 min" : "no budget tracking"}
          </span>
        </div>
      </div>
    </Frame>
  )
}
