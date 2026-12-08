"use client"

import { useRef, useState } from "react"

import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

import { Frame } from "../frame"

// DEFAULT_GATES from src/suggest.ts, kept from jev-shell-history.
const MIN_SCORE = 0.3
const THRESHOLD = 0.5
const STRONG = 0.9

const PRESETS = [
  {
    label: "gst",
    score: 0.96,
    noul: 0.8,
    note: "Real top score from the live model; the match confidence here is illustrative.",
  },
  {
    label: "tiny history",
    score: 0.93,
    noul: 0.35,
    note: "Illustrative: the match check under-fires, but the ranking is decisive, so it still shows.",
  },
  {
    label: "make coffee",
    score: 0.24,
    noul: 0.04,
    note: "Illustrative: nothing fits, the ranking spreads thin and the gate stays shut.",
  },
  {
    label: "borderline",
    score: 0.55,
    noul: 0.42,
    note: "Illustrative: a so-so pick with a weak match. Nothing is shown.",
  },
]

export function shows(score: number, noul: number) {
  if (score < MIN_SCORE) return false
  return noul >= THRESHOLD || score >= STRONG
}

// Drag the point: x is the top candidate's score, y is how sure the model
// is that anything matches at all. The blue region is where a suggestion
// appears in fuzzy mode.
export function GateLab() {
  const [score, setScore] = useState(0.96)
  const [noul, setNoul] = useState(0.8)
  const [note, setNote] = useState(PRESETS[0].note)
  const ref = useRef<HTMLDivElement>(null)
  const dragged = useRef(false)
  const handleRef = useRef<HTMLSpanElement>(null)
  const grab = useRef({ x: 0, y: 0 })

  const moveTo = (clientX: number, clientY: number) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    setScore(Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)))
    setNoul(Math.min(1, Math.max(0, 1 - (clientY - rect.top) / rect.height)))
    setNote("Your own point.")
    if (!dragged.current) {
      dragged.current = true
      track("demo-guesswork-gate")
    }
  }

  const visible = shows(score, noul)
  const reason =
    score < MIN_SCORE
      ? `Top score under ${MIN_SCORE}: never shown.`
      : noul >= THRESHOLD
        ? `Match confidence at or over ${THRESHOLD}: shown.`
        : score >= STRONG
          ? `Score at or over ${STRONG} overrides a weak match check: shown.`
          : "Weak match and no decisive score: hidden."

  return (
    <Frame
      caption="The gate from the code, in fuzzy mode. Prefix matches skip it and always show."
      hint="Drag the point"
    >
      <div className="grid gap-5 p-4 sm:grid-cols-[1fr_200px] sm:p-5">
        <div>
          <div
            ref={ref}
            role="slider"
            tabIndex={0}
            aria-label="Top score and match confidence"
            aria-valuenow={Math.round(score * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuetext={`score ${score.toFixed(2)}, match ${noul.toFixed(2)}`}
            data-cursor="Drag"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId)
              const handle = handleRef.current
              if (handle?.contains(event.target as Node)) {
                // Keep the finger where it grabbed the handle, no jump.
                const r = handle.getBoundingClientRect()
                grab.current = {
                  x: event.clientX - (r.left + r.width / 2),
                  y: event.clientY - (r.top + r.height / 2),
                }
                return
              }
              grab.current = { x: 0, y: 0 }
              moveTo(event.clientX, event.clientY)
            }}
            onPointerMove={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                moveTo(
                  event.clientX - grab.current.x,
                  event.clientY - grab.current.y
                )
              }
            }}
            onKeyDown={(event) => {
              const step = 0.05
              if (event.key === "ArrowRight")
                setScore((v) => Math.min(1, v + step))
              if (event.key === "ArrowLeft")
                setScore((v) => Math.max(0, v - step))
              if (event.key === "ArrowUp") setNoul((v) => Math.min(1, v + step))
              if (event.key === "ArrowDown")
                setNoul((v) => Math.max(0, v - step))
            }}
            // The pad lets vertical swipes scroll the page on phones; the
            // handle below is touch-none so it drags on both axes.
            className="focus-visible:ring-signal/40 relative aspect-square w-full touch-pan-y select-none rounded-xl outline-none focus-visible:ring-2 sm:aspect-[4/3]"
          >
            <div className="border-glass-border absolute inset-0 overflow-hidden rounded-xl border">
              {/* Shown region: score >= 0.3 and (noul >= 0.5 or score >= 0.9). */}
              <div
                className="bg-signal-soft absolute"
                style={{
                  left: `${MIN_SCORE * 100}%`,
                  right: 0,
                  top: 0,
                  bottom: `${THRESHOLD * 100}%`,
                }}
              />
              <div
                className="bg-signal-soft absolute"
                style={{
                  left: `${STRONG * 100}%`,
                  right: 0,
                  top: `${(1 - THRESHOLD) * 100}%`,
                  bottom: 0,
                }}
              />
              <span
                className="border-signal/40 absolute inset-y-0 border-l border-dashed"
                style={{ left: `${MIN_SCORE * 100}%` }}
              />
              <span
                className="border-signal/40 absolute inset-y-0 border-l border-dashed"
                style={{ left: `${STRONG * 100}%` }}
              />
              <span
                className="border-signal/40 absolute inset-x-0 border-t border-dashed"
                style={{ top: `${(1 - THRESHOLD) * 100}%` }}
              />
              <span className="text-faint-foreground absolute bottom-1.5 right-2 font-mono text-[0.625rem]">
                top score →
              </span>
              <span className="text-faint-foreground absolute left-2 top-1.5 font-mono text-[0.625rem]">
                ↑ match confidence
              </span>
            </div>
            {/* Outside the clipped layer so the 44px hit area survives at the edges. */}
            <span
              ref={handleRef}
              data-gate-handle=""
              className="absolute flex size-11 -translate-x-1/2 translate-y-1/2 cursor-grab touch-none items-center justify-center rounded-full active:cursor-grabbing"
              style={{ left: `${score * 100}%`, bottom: `${noul * 100}%` }}
            >
              <span
                className={cn(
                  "absolute inset-1.5 rounded-full border transition-colors",
                  visible
                    ? "border-signal/50 bg-signal/10"
                    : "border-foreground/25 bg-foreground/5"
                )}
              />
              <span
                className={cn(
                  "relative size-4 rounded-full border-2 shadow-lg transition-colors",
                  visible
                    ? "bg-signal border-background"
                    : "bg-background border-foreground/50"
                )}
              />
            </span>
          </div>
          <div className="mt-6 flex flex-wrap gap-1.5">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setScore(preset.score)
                  setNoul(preset.noul)
                  setNote(preset.note)
                  track("demo-guesswork-preset", { preset: preset.label })
                }}
                className="border-glass-border text-muted-foreground hover:text-foreground hover:border-signal/40 rounded-full border px-2.5 py-1 font-mono text-[0.6875rem] transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <div>
            <p className="eyebrow">Top score</p>
            <p className="font-display text-[1.75rem] leading-none">
              {score.toFixed(2)}
            </p>
          </div>
          <div>
            <p className="eyebrow">Match confidence</p>
            <p className="font-display text-[1.75rem] leading-none">
              {noul.toFixed(2)}
            </p>
          </div>
          <div
            aria-live="polite"
            className={cn(
              "rounded-xl px-3 py-2.5 text-[0.8125rem] leading-snug",
              visible
                ? "bg-signal-soft text-signal-text"
                : "bg-foreground/[0.04] text-muted-foreground"
            )}
          >
            {visible ? "Suggestion shown" : "Stays quiet"}
            <span className="text-foreground/70 mt-1 block text-[0.75rem]">
              {reason}
            </span>
          </div>
          <p className="text-faint-foreground text-[0.6875rem] leading-snug">
            {note}
          </p>
        </div>
      </div>
    </Frame>
  )
}
