"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
} from "lucide-react"
import { useInView, useReducedMotion } from "motion/react"

import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

// Sends each interaction type once per mount, so scrubbing or stepping
// doesn't flood analytics.
export function useTrackOnce(name: string) {
  const sent = useRef(new Set<string>())
  return useCallback(
    (action: string) => {
      if (sent.current.has(action)) return
      sent.current.add(action)
      track(name, { action })
    },
    [name]
  )
}

// Auto-advances while the block is on screen, unless the reader prefers
// reduced motion or has taken over with the controls.
export function useStepper(
  ref: React.RefObject<HTMLElement | null>,
  total: number,
  intervalMs: number
) {
  const inView = useInView(ref, { amount: 0.4 })
  const reduceMotion = useReducedMotion()
  const [step, setStep] = useState(0)
  const [choice, setChoice] = useState<boolean | null>(null)

  const last = total - 1
  const playing = (choice ?? !reduceMotion) && inView && step < last

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(
      () => setStep((s) => Math.min(last, s + 1)),
      intervalMs
    )
    return () => clearTimeout(timer)
  }, [playing, step, last, intervalMs])

  return {
    step,
    last,
    playing,
    go: (next: number) => {
      setChoice(false)
      setStep(Math.max(0, Math.min(last, next)))
    },
    toggle: () => {
      if (playing) {
        setChoice(false)
        return
      }
      if (step >= last) setStep(0)
      setChoice(true)
    },
    reset: () => {
      setStep(0)
      setChoice(null)
    },
  }
}

const buttonClass =
  "text-muted-foreground hover:text-foreground hover:bg-foreground/[0.06] grid size-8 place-items-center rounded-full transition-colors disabled:pointer-events-none disabled:opacity-35"

export function StepControls({
  stepper,
  label,
  onAction,
}: {
  stepper: ReturnType<typeof useStepper>
  label: string
  onAction?: (action: string) => void
}) {
  const { step, last, playing, go, toggle } = stepper
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label={`Previous ${label}`}
        className={buttonClass}
        disabled={step === 0}
        onClick={() => {
          onAction?.("step")
          go(step - 1)
        }}
      >
        <ChevronLeftIcon className="size-4" />
      </button>
      <button
        type="button"
        aria-label={playing ? "Pause" : step >= last ? "Replay" : "Play"}
        className="bg-foreground text-background hover:bg-foreground/85 grid size-8 place-items-center rounded-full transition-colors"
        onClick={() => {
          onAction?.("play")
          toggle()
        }}
      >
        {playing ? (
          <PauseIcon className="size-3.5" />
        ) : step >= last ? (
          <RotateCcwIcon className="size-3.5" />
        ) : (
          <PlayIcon className="size-3.5" />
        )}
      </button>
      <button
        type="button"
        aria-label={`Next ${label}`}
        className={buttonClass}
        disabled={step >= last}
        onClick={() => {
          onAction?.("step")
          go(step + 1)
        }}
      >
        <ChevronRightIcon className="size-4" />
      </button>
      <span className="text-faint-foreground ml-1 font-mono text-[0.6875rem] tabular-nums">
        {step + 1}/{last + 1}
      </span>
    </div>
  )
}

// A small segmented switch for before/after and mode toggles.
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  label: string
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="bg-foreground/[0.05] inline-flex max-w-full flex-wrap gap-0.5 rounded-[18px] p-0.5"
      onKeyDown={(event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return
        event.preventDefault()
        const index = options.findIndex((o) => o.value === value)
        const delta = event.key === "ArrowRight" ? 1 : -1
        const next = options[(index + delta + options.length) % options.length]
        onChange(next.value)
        const group = event.currentTarget
        requestAnimationFrame(() =>
          group
            .querySelector<HTMLButtonElement>('[aria-checked="true"]')
            ?.focus()
        )
      }}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded-full px-3 py-1 text-[0.75rem] transition-colors",
              active
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

// Reserves the height of the longest text so swapping copy never shifts
// the layout. Every sizer shares the visible text's typography.
export function StableText({
  texts,
  className,
  children,
}: {
  texts: string[]
  className: string
  children: React.ReactNode
}) {
  return (
    <div className="grid">
      {[...new Set(texts)].map((text) => (
        <p
          key={text}
          aria-hidden
          className={cn(className, "invisible [grid-area:1/1]")}
        >
          {text}
        </p>
      ))}
      <div className="[grid-area:1/1]">{children}</div>
    </div>
  )
}
