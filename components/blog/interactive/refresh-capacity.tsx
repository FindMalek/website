"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"

import { Frame } from "@/components/site/case-study/interactive/frame"

import { StableText, useTrackOnce } from "./stepper"

const REFRESH_VISITS_PER_DAY = 2
const TARGET = 8
const MAX_DAYS = 30
const STOPS = [7, 14, 21, 30]
const NOTES = {
  weekly:
    "Weekly refreshes for everyone top out around 14 people, which is why the weekly digest isn't a default.",
  other: "Everything past them is headroom, not a growth plan.",
}
const NOTE_CLASS = "text-muted-foreground text-[0.75rem] leading-snug"

// The capacity table from sonaraem#290 as a slider: 4 visits a day, about 2
// of them for refreshes, so population ≈ 2 × refresh interval.
export function RefreshCapacity() {
  const [days, setDays] = useState(21)
  const trackOnce = useTrackOnce("demo-blog-capacity")
  const population = REFRESH_VISITS_PER_DAY * days

  return (
    <Frame
      caption="On paper, from the capacity table in sonaraem#290. Real demand for exports and sign-ins moves the split."
      hint="Drag the interval"
    >
      <div className="flex flex-col gap-5 p-4 sm:p-5">
        <div>
          <p className="eyebrow mb-2">One day of budget</p>
          <ol className="grid grid-cols-4 gap-1.5">
            {[
              "refresh",
              "refresh",
              "exports + sign-ins",
              "exports + sign-ins",
            ].map((label, i) => (
              <li
                key={i}
                className={cn(
                  "flex h-11 flex-col justify-center rounded-lg border px-2 text-[0.6875rem] leading-tight",
                  i < REFRESH_VISITS_PER_DAY
                    ? "border-signal bg-signal-soft"
                    : "border-glass-border text-muted-foreground"
                )}
              >
                <span className="font-medium">visit {i + 1}</span>
                <span className="truncate opacity-80">{label}</span>
              </li>
            ))}
          </ol>
          <p className="text-faint-foreground mt-1.5 text-[0.6875rem]">
            1 visit = 1 add + 1 remove. 4 of each per 24 h, the 5th kept as
            margin.
          </p>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label
              htmlFor="refresh-interval"
              className="text-muted-foreground text-[0.8125rem]"
            >
              Refresh everyone every
            </label>
            <span className="font-display text-[1.5rem] tabular-nums leading-none">
              {days} days
            </span>
          </div>
          <input
            id="refresh-interval"
            type="range"
            min={7}
            max={MAX_DAYS}
            step={1}
            value={days}
            onChange={(event) => {
              trackOnce("slide")
              setDays(Number(event.target.value))
            }}
            aria-valuetext={`${days} days, about ${population} people`}
            className="accent-signal mt-3 h-6 w-full cursor-pointer touch-pan-y"
          />
          <div className="relative mt-0.5 h-4">
            {STOPS.map((stop) => (
              <button
                key={stop}
                type="button"
                tabIndex={-1}
                onClick={() => {
                  trackOnce("stop")
                  setDays(stop)
                }}
                className={cn(
                  "absolute -translate-x-1/2 font-mono text-[0.625rem] tabular-nums transition-colors",
                  stop === days
                    ? "text-signal"
                    : "text-faint-foreground hover:text-foreground"
                )}
                style={{
                  left: `calc(${((stop - 7) / (MAX_DAYS - 7)) * 100}% + ${
                    (0.5 - (stop - 7) / (MAX_DAYS - 7)) * 12
                  }px)`,
                }}
              >
                {stop}d
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <p className="eyebrow">People it can keep fresh</p>
            <p className="font-display text-[1.5rem] tabular-nums leading-none">
              ~{population}
            </p>
          </div>
          <ul
            aria-hidden
            className="grid grid-cols-[repeat(15,minmax(0,1fr))] gap-1 sm:grid-cols-[repeat(20,minmax(0,1fr))]"
          >
            {Array.from(
              { length: REFRESH_VISITS_PER_DAY * MAX_DAYS },
              (_, i) => (
                <li
                  key={i}
                  className={cn(
                    "aspect-square rounded-full transition-colors duration-200",
                    i < TARGET
                      ? "bg-signal"
                      : i < population
                        ? "bg-signal/35"
                        : "bg-foreground/[0.06]"
                  )}
                />
              )
            )}
          </ul>
          <p className="text-muted-foreground mt-3 flex items-center gap-1.5 text-[0.75rem]">
            <span className="bg-signal inline-block size-2 rounded-full" />
            the 7 or 8 friends it&apos;s actually for
          </p>
          <div className="mt-1">
            <StableText texts={Object.values(NOTES)} className={NOTE_CLASS}>
              <p className={NOTE_CLASS}>
                {days === 7 ? NOTES.weekly : NOTES.other}
              </p>
            </StableText>
          </div>
        </div>
      </div>
    </Frame>
  )
}
