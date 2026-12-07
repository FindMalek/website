"use client"

import { useEffect, useId, useRef, useState } from "react"
import { SearchIcon } from "lucide-react"

import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

import { Frame } from "../frame"
import { formatDuration, getLibrary } from "./library"
import { buildIndex, type Hit, type SearchIndex } from "./search-index"

const SAMPLES = ["atlsa", "satelite", "nightglass", "silver orb", "ocean 12"]
const TIER_LABEL = ["exact", "starts with", "every word", "typo"] as const
const HISTORY = 16
const ROWS = 8

// Type and the results come back on every keystroke, with the time the
// search took measured right here in the visitor's browser.
export function LodesongSearch() {
  const index = useRef<SearchIndex | null>(null)
  const [built, setBuilt] = useState<number | null>(null)
  const [input, setInput] = useState("")
  const [hits, setHits] = useState<Hit[]>([])
  const [matched, setMatched] = useState(0)
  const [times, setTimes] = useState<number[]>([])
  const tracked = useRef(false)
  const inputId = useId()

  const ensureIndex = () => {
    if (index.current) return index.current
    const started = performance.now()
    index.current = buildIndex(getLibrary())
    setBuilt(performance.now() - started)
    return index.current
  }

  // Build after first paint, when the browser is idle, so the page loads
  // without it.
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 200))
    const cancel = window.cancelIdleCallback ?? clearTimeout
    const handle = idle(() => ensureIndex())
    return () => cancel(handle as number)
  }, [])

  const run = (text: string, sample: boolean) => {
    setInput(text)
    if (!tracked.current && text.trim()) {
      tracked.current = true
      track("demo-lodesong-search", { sample })
    }
    const searchIndex = ensureIndex()
    const started = performance.now()
    const result = searchIndex.query(text)
    let took = performance.now() - started
    // Some browsers round performance.now() to a millisecond, which would
    // show a fast search as 0. Under 2 ms, repeat it and take the average.
    if (took < 2) {
      let runs = 0
      const again = performance.now()
      do {
        searchIndex.query(text)
        runs += 1
      } while (performance.now() - again < 4 && runs < 50)
      took = (performance.now() - again) / runs
    }
    setHits(result.hits)
    setMatched(result.matched)
    if (text.trim()) setTimes((current) => [...current, took].slice(-HISTORY))
  }

  const last = times.at(-1)
  const slowest = times.length ? Math.max(...times) : 0
  const scale = Math.max(slowest, 2)

  return (
    <Frame
      caption={
        <>
          A small re-creation of lodesong&apos;s search, running in your browser
          over the 10,000 generated songs from the repo&apos;s tests. The real
          one is SQLite FTS5 on the server:{" "}
          <a
            href="https://github.com/FindMalek/lodesong/blob/6cc09aaf6fde1c52e885254a6e0c97855d1eb6cb/apps/api/src/search-index.ts"
            target="_blank"
            rel="noreferrer"
            className="link-underline"
          >
            search-index.ts
          </a>
          .
        </>
      }
      hint="Type, typos welcome"
    >
      <div className="p-3 sm:p-4">
        <label
          htmlFor={inputId}
          className="border-glass-border focus-within:border-signal/60 flex h-11 items-center gap-2.5 rounded-xl border px-3 transition-colors"
        >
          <SearchIcon className="text-faint-foreground size-4 shrink-0" />
          <input
            id={inputId}
            value={input}
            onChange={(event) => run(event.target.value, false)}
            placeholder="Search 10,000 songs"
            aria-label="Search songs"
            aria-describedby={`${inputId}-status`}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            className="placeholder:text-faint-foreground min-w-0 flex-1 bg-transparent text-base outline-none sm:text-[0.9375rem]"
          />
          {input && (
            <button
              type="button"
              onClick={() => run("", false)}
              className="text-faint-foreground hover:text-foreground font-mono text-[0.6875rem] uppercase tracking-wider"
            >
              Clear
            </button>
          )}
        </label>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {SAMPLES.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => run(sample, true)}
              className={cn(
                "border-glass-border hover:border-signal/50 rounded-full border px-2.5 py-1 font-mono text-[0.6875rem] transition-colors",
                input === sample
                  ? "border-signal/60 text-foreground"
                  : "text-muted-foreground"
              )}
            >
              {sample}
            </button>
          ))}
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_11rem]">
          <ol
            aria-label="Results"
            className="border-glass-border divide-glass-border divide-y overflow-hidden rounded-xl border"
            style={{ height: `${ROWS * 2.75}rem` }}
          >
            {hits.map((hit) => (
              <li
                key={hit.song.index}
                className="flex h-11 items-center gap-3 px-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.8125rem] leading-tight">
                    {hit.song.title}
                  </p>
                  <p className="text-muted-foreground truncate text-[0.6875rem] leading-tight">
                    {hit.song.artist} · {hit.song.album}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 font-mono text-[0.625rem] uppercase tracking-wider",
                    hit.tier === 3 ? "text-signal" : "text-faint-foreground"
                  )}
                >
                  {TIER_LABEL[hit.tier]}
                </span>
                <span className="text-faint-foreground hidden w-9 shrink-0 text-right font-mono text-[0.6875rem] sm:block">
                  {formatDuration(hit.song.duration)}
                </span>
              </li>
            ))}
            {!hits.length && (
              <li className="text-muted-foreground grid h-full place-items-center px-6 text-center text-[0.8125rem]">
                {input.trim()
                  ? "Nothing close enough. Typo matches need half the trigrams to line up."
                  : "Try a typo like atlsa, or a name with the space missing."}
              </li>
            )}
          </ol>

          <div className="border-glass-border flex flex-col justify-between gap-4 rounded-xl border p-3">
            <div>
              <p className="eyebrow">This keystroke</p>
              <p className="font-display mt-1.5 text-[2rem] tabular-nums leading-none">
                {last === undefined ? "–" : formatMs(last)}
              </p>
              <p className="text-muted-foreground mt-1.5 text-[0.75rem] leading-snug">
                {input.trim()
                  ? `${matched === 200 ? "200+" : matched} matches, top ${Math.min(hits.length, ROWS)} shown`
                  : "timed with performance.now(), averaged when under 2 ms"}
              </p>
            </div>
            <div>
              <div
                aria-hidden
                className="flex h-12 items-end gap-[3px]"
                title="The last 16 keystrokes"
              >
                {Array.from({ length: HISTORY }, (_, i) => {
                  const value = times[i - (HISTORY - times.length)]
                  return (
                    <span
                      key={i}
                      className={cn(
                        "flex-1 rounded-sm",
                        value === undefined
                          ? "bg-foreground/[0.06] h-1"
                          : i === HISTORY - 1
                            ? "bg-signal"
                            : "bg-foreground/25"
                      )}
                      style={
                        value === undefined
                          ? undefined
                          : {
                              height: `${Math.max(8, (value / scale) * 100)}%`,
                            }
                      }
                    />
                  )
                })}
              </div>
              <p
                id={`${inputId}-status`}
                className="text-faint-foreground mt-2 text-[0.6875rem] leading-snug"
                aria-live="polite"
              >
                {built === null
                  ? "Building the index…"
                  : `Index of 10,000 songs built in ${formatMs(built)} on this device.`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Frame>
  )
}

function formatMs(ms: number) {
  if (ms < 1) return `${ms.toFixed(2)} ms`
  if (ms < 10) return `${ms.toFixed(1)} ms`
  return `${Math.round(ms)} ms`
}
