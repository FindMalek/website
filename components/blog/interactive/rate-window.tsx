"use client"

import { useEffect, useRef, useState } from "react"
import { useInView, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

import { Frame } from "@/components/site/case-study/interactive/frame"

import { Segmented, StableText, useTrackOnce } from "./stepper"

type Mode = "bucket" | "log"

const CAP = 10
const WINDOW = 60
const SPAN = 120

// An agent with 30 requests queued at t=0, sent as fast as each limiter
// allows. Bucket: holds 10, refills 10 per 60 s, so one every 6 s once
// empty. Log: at most 10 sends in any 60 s, like rate-guard's Bucket class.
function sends(mode: Mode): number[] {
  const out: number[] = Array.from({ length: CAP }, () => 0)
  if (mode === "bucket") {
    for (let t = WINDOW / CAP; t <= SPAN; t += WINDOW / CAP) out.push(t)
  } else {
    for (let t = WINDOW; t <= SPAN; t += WINDOW) {
      for (let i = 0; i < CAP; i++) out.push(t)
    }
  }
  return out
}

const SENDS: Record<Mode, number[]> = {
  bucket: sends("bucket"),
  log: sends("log"),
}

const NOTES: Record<Mode, string> = {
  bucket:
    "The first version. The bucket starts full, empties at once, then refills one every 6 s. The first minute fits 19, nearly double the share.",
  log: "What shipped. The log remembers every send and only lets one more through when the oldest leaves the window. Never more than 10.",
}
const NOTE_CLASS = "text-muted-foreground text-[0.8125rem] leading-relaxed"

const countIn = (times: number[], start: number) =>
  times.filter((t) => t >= start && t < start + WINDOW).length

const worst = (times: number[]) =>
  Math.max(...times.map((t) => countIn(times, t)))

function Dots({ times }: { times: number[] }) {
  const seen = new Map<number, number>()
  return (
    <>
      {times.map((t, i) => {
        const stack = seen.get(t) ?? 0
        seen.set(t, stack + 1)
        return (
          <span
            key={i}
            className="bg-foreground absolute size-[7px] -translate-x-1/2 rounded-full"
            style={{ left: `${(t / SPAN) * 100}%`, bottom: 4 + stack * 9 }}
          />
        )
      })}
    </>
  )
}

// Slide a 60 s window over the send times and count what's inside.
export function RateWindow() {
  const [mode, setMode] = useState<Mode>("bucket")
  const [start, setStart] = useState(0)
  const [touched, setTouched] = useState(false)
  const track = useRef<HTMLDivElement>(null)
  const inView = useInView(track, { amount: 0.6 })
  const reduceMotion = useReducedMotion()
  const trackOnce = useTrackOnce("demo-blog-rate-guard")

  useEffect(() => {
    if (touched || reduceMotion || !inView) return
    let raf = 0
    const t0 = performance.now()
    let drawn = 0
    const tick = (now: number) => {
      // A slow sweep reads fine at 20 renders a second.
      if (now - drawn >= 50) {
        drawn = now
        const phase = ((now - t0) / 7000) % 2
        setStart(WINDOW * (phase < 1 ? phase : 2 - phase))
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [touched, reduceMotion, inView])

  const times = SENDS[mode]
  const inside = countIn(times, start)
  const peak = worst(times)
  const over = inside > CAP

  const takeOver = (action: string) => {
    trackOnce(action)
    setTouched(true)
  }

  const moveTo = (clientX: number) => {
    const rect = track.current?.getBoundingClientRect()
    if (!rect) return
    const center = ((clientX - rect.left) / rect.width) * SPAN
    setStart(Math.min(SPAN - WINDOW, Math.max(0, center - WINDOW / 2)))
  }

  return (
    <Frame
      caption="Simulation. One agent with a 1% share of 1,000 requests per 60 s, so 10 per window, and 30 requests to send."
      hint="Drag the window"
    >
      <div className="flex flex-col gap-4 p-4 sm:p-5">
        <Segmented
          label="Limiter"
          value={mode}
          onChange={(next) => {
            takeOver("mode")
            setMode(next)
          }}
          options={[
            { value: "bucket", label: "Token bucket" },
            { value: "log", label: "Sliding-window log" },
          ]}
        />

        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">In this 60 s window</p>
            <p
              className={cn(
                "font-display mt-1 text-[2rem] tabular-nums leading-none transition-colors",
                over ? "text-destructive" : "text-foreground"
              )}
            >
              {inside}
              <span className="text-faint-foreground text-[1rem]">
                {" "}
                / {CAP}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              takeOver("busiest")
              const best = times.reduce(
                (acc, t) =>
                  countIn(times, Math.min(t, SPAN - WINDOW)) >
                  countIn(times, acc)
                    ? Math.min(t, SPAN - WINDOW)
                    : acc,
                0
              )
              setStart(best)
            }}
            className="border-glass-border hover:border-signal/50 shrink-0 rounded-full border px-3 py-1 text-[0.75rem] transition-colors"
          >
            busiest: <span className="font-mono">{peak}</span>
          </button>
        </div>

        <div
          ref={track}
          className="relative h-[124px] cursor-grab touch-pan-y select-none active:cursor-grabbing"
          data-cursor="Drag"
          onPointerDown={(event) => {
            takeOver("drag")
            event.currentTarget.setPointerCapture(event.pointerId)
            moveTo(event.clientX)
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) {
              moveTo(event.clientX)
            }
          }}
        >
          <div
            role="slider"
            tabIndex={0}
            aria-label="60 second window start"
            aria-valuemin={0}
            aria-valuemax={SPAN - WINDOW}
            aria-valuenow={Math.round(start)}
            aria-valuetext={`${Math.round(start)} to ${Math.round(start) + WINDOW} seconds, ${inside} requests`}
            onKeyDown={(event) => {
              const step =
                event.key === "ArrowRight"
                  ? 3
                  : event.key === "ArrowLeft"
                    ? -3
                    : 0
              if (!step) return
              event.preventDefault()
              takeOver("keys")
              setStart((s) => Math.min(SPAN - WINDOW, Math.max(0, s + step)))
            }}
            className={cn(
              "focus-visible:ring-ring absolute inset-y-0 rounded-lg border outline-none focus-visible:ring-2",
              over
                ? "border-destructive/60 bg-destructive/10"
                : "border-signal/60 bg-signal-soft"
            )}
            style={{
              left: `${(start / SPAN) * 100}%`,
              width: `${(WINDOW / SPAN) * 100}%`,
            }}
          />
          <div className="border-glass-border absolute inset-x-0 bottom-0 border-b" />
          <Dots times={times} />
        </div>
        <div className="text-faint-foreground -mt-2 flex justify-between font-mono text-[0.625rem]">
          <span>0 s</span>
          <span>60 s</span>
          <span>120 s</span>
        </div>

        <StableText texts={Object.values(NOTES)} className={NOTE_CLASS}>
          <p className={NOTE_CLASS}>{NOTES[mode]}</p>
        </StableText>
      </div>
    </Frame>
  )
}
