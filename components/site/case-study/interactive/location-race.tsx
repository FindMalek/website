"use client"

import { useEffect, useRef, useState } from "react"
import { RotateCcwIcon } from "lucide-react"

import { track } from "@/lib/track"

import { Frame } from "./frame"
import { useInViewOnce } from "./use-in-view-once"

const BEFORE_MS = 90_000
const AFTER_MS = 100
const SPEEDUP = 10

// The same estimate, run both ways. The slow one plays 10× faster than
// real time so the race fits on screen; the clock shows the real seconds.
export function LocationRace() {
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(false)
  const raf = useRef(0)

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const start = () => {
    cancelAnimationFrame(raf.current)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setElapsed(BEFORE_MS)
      return
    }
    setRunning(true)
    const t0 = performance.now()
    const tick = (now: number) => {
      const real = (now - t0) * SPEEDUP
      setElapsed(Math.min(real, BEFORE_MS))
      if (real < BEFORE_MS) raf.current = requestAnimationFrame(tick)
      else setRunning(false)
    }
    raf.current = requestAnimationFrame(tick)
  }

  const viewRef = useInViewOnce<HTMLDivElement>(() => start())

  const rows = [
    { label: "Before: distance computed per row", total: BEFORE_MS },
    { label: "After: PostGIS geography + partial GIST index", total: AFTER_MS },
  ]

  const format = (ms: number) =>
    ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${Math.round(ms)} ms`

  return (
    <Frame
      caption="Measured on a near-production clone: about 90 s before, about 100 ms after. The slow bar plays at 10× speed."
      hint="Starts on scroll"
    >
      <div ref={viewRef} className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[0.8125rem]">
            How many users and teams are near this job?
          </p>
          <button
            type="button"
            onClick={() => {
              track("demo-location-race")
              start()
            }}
            disabled={running}
            className="bg-foreground text-background flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[0.75rem] font-medium disabled:opacity-60"
          >
            <RotateCcwIcon
              className={running ? "size-3 animate-spin" : "size-3"}
            />
            {running ? "Running…" : "Run again"}
          </button>
        </div>
        <ul className="mt-5 flex flex-col gap-4">
          {rows.map((row) => {
            const progress = Math.min(1, elapsed / row.total)
            const finished = progress >= 1
            return (
              <li key={row.label}>
                <div className="mb-1.5 flex justify-between gap-3 text-[0.75rem]">
                  <span className="text-muted-foreground">{row.label}</span>
                  <span
                    className={
                      finished
                        ? "text-signal font-mono"
                        : "text-faint-foreground font-mono"
                    }
                  >
                    {elapsed ? format(Math.min(elapsed, row.total)) : "—"}
                    {finished && " ✓"}
                  </span>
                </div>
                <div className="bg-foreground/[0.06] h-2 overflow-hidden rounded-full">
                  <div
                    className="bg-signal h-full rounded-full"
                    style={{ width: `${progress * 100}%` }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </Frame>
  )
}
