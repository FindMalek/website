"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { PlayIcon, RotateCcwIcon, WifiIcon, WifiOffIcon } from "lucide-react"
import { useInView } from "motion/react"

import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

import { Frame } from "../frame"
import { formatDuration, getLibrary, type Song } from "./library"
import {
  createSim,
  playAt,
  SAFE_AHEAD,
  SPEED,
  STALL_MS,
  step,
  wanted,
  type SimState,
} from "./precache-sim"

const QUEUE_LENGTH = 6
/** In the scripted run, how long each saved song plays offline before it skips ahead. */
const SCRIPT_SKIP_MS = 1500

function pickQueue(): Song[] {
  const songs = getLibrary()
  for (let i = 0; i + QUEUE_LENGTH <= songs.length; i += 1) {
    const run = songs.slice(i, i + QUEUE_LENGTH)
    const first = run[0] as Song
    if (
      first.duration >= 300 &&
      run.every((song) => song.album === first.album)
    )
      return run
  }
  return songs.slice(0, QUEUE_LENGTH)
}

type Script = {
  active: boolean
  offlineAt: number | null
  songStarted: number
  song: number
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"

// Read after hydration, so the server and first client render agree.
function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

function same(a: SimState, b: SimState) {
  return (
    a.current === b.current &&
    a.position === b.position &&
    a.buffered === b.buffered &&
    a.online === b.online &&
    a.waiting === b.waiting &&
    a.gate === b.gate &&
    a.downloading === b.downloading &&
    a.progress === b.progress &&
    a.playing === b.playing &&
    a.done === b.done &&
    a.stallLeft === b.stallLeft &&
    a.saved.every((saved, i) => saved === b.saved[i])
  )
}

// A queue playing, the next 3 songs saving in the background, and a switch
// to drop the network. It plays a short scripted run the first time it comes
// into view, then it's yours: tap a song, stall the stream, go offline.
export function LodesongPrecache() {
  const [songs] = useState(pickQueue)
  const fresh = () => createSim(songs.map((song) => song.duration))
  const [sim, setSim] = useState<SimState>(fresh)
  const simRef = useRef(sim)
  const script = useRef<Script>({
    active: false,
    offlineAt: null,
    songStarted: 0,
    song: 0,
  })
  const [started, setStarted] = useState(false)
  const tracked = useRef(new Set<string>())

  const box = useRef<HTMLDivElement>(null)
  const inView = useInView(box, { amount: 0.35 })
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false
  )

  const commit = (next: SimState) => {
    const before = simRef.current
    simRef.current = next
    if (!same(before, next)) setSim(next)
  }

  const once = (action: string) => {
    if (tracked.current.has(action)) return
    tracked.current.add(action)
    track("demo-lodesong-precache", { action })
  }

  const takeOver = () => {
    script.current.active = false
  }

  const runScript = () => {
    setStarted(true)
    script.current = {
      active: true,
      offlineAt: null,
      songStarted: performance.now(),
      song: 0,
    }
    commit(playAt(fresh(), 0))
  }

  // First time in view: the scripted run, unless motion is reduced.
  useEffect(() => {
    if (!inView || started || reduced) return
    const frame = requestAnimationFrame(runScript)
    return () => cancelAnimationFrame(frame)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduced, started])

  // The clock runs only while the block is on screen.
  useEffect(() => {
    if (!inView || !sim.playing) return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const elapsed = Math.min(64, now - last)
      last = now
      let next = step(simRef.current, elapsed)
      const s = script.current
      if (s.active) {
        if (next.current !== s.song) {
          s.song = next.current
          s.songStarted = now
        }
        const upcoming = [1, 2, 3].every((i) => next.saved[i])
        const nearEnd =
          next.current === 0 &&
          (next.durations[0] ?? 0) - next.position < SAFE_AHEAD / 2
        if (next.online && s.offlineAt === null && (upcoming || nearEnd))
          s.offlineAt = now + (nearEnd ? 0 : 450)
        if (next.online && s.offlineAt !== null && now >= s.offlineAt)
          next = { ...next, online: false }
        if (
          !next.online &&
          next.current > 0 &&
          next.current + 1 < next.durations.length &&
          next.saved[next.current] &&
          now - s.songStarted > SCRIPT_SKIP_MS
        ) {
          next = playAt(next, next.current + 1)
          s.song = next.current
          s.songStarted = now
        }
        if (!next.online && next.waiting) s.active = false
      }
      commit(next)
      if (next.playing) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, sim.playing])

  const current = songs[sim.current] as Song
  const duration = current.duration
  const fromCache = sim.saved[sim.current]
  const blocked = sim.waiting && !sim.online
  const inLine = wanted(sim)
  const canStall =
    sim.playing && sim.online && !fromCache && sim.buffered < duration

  const status = (() => {
    if (sim.done) return "End of the queue."
    if (!sim.playing && !started)
      return reduced
        ? "Press play to run it."
        : "It starts by itself when you scroll here, or press play."
    if (!sim.playing) return "Paused. Press replay to run it again."
    if (blocked)
      return `Offline, and ${current.title} was never saved, so it can't load. The real player retries a few times, then skips it.`
    if (sim.waiting)
      return sim.stallLeft > 0
        ? "The stream stalled. The download in progress is cancelled and goes back to the front of the line."
        : "Buffering."
    if (!sim.online && fromCache)
      return `Offline. ${current.title} was saved, so it plays from the service worker's cache.`
    if (!sim.online)
      return "Offline. This song keeps playing what it has buffered."
    if (!sim.gate)
      return `Streaming. Nothing else downloads until ${SAFE_AHEAD} s are buffered ahead.`
    if (sim.downloading !== null)
      return `${SAFE_AHEAD} s buffered, so the next songs save in the background: one at a time, at low priority.`
    if (fromCache) return "Playing from the cache."
    return "The next 3 are saved. The window moves when the next song starts."
  })()

  const ahead = Math.min(duration, sim.position + SAFE_AHEAD)

  return (
    <Frame
      caption={`Illustrative: a simulation of lodesong's rules, sped up ${SPEED}×. The rules are the real ones, the speeds are made up.`}
      hint="Tap a song or go offline"
    >
      <div ref={box} className="p-3 sm:p-4">
        <div className="border-glass-border rounded-xl border p-3 sm:p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="eyebrow">Now playing</p>
              <p className="mt-1.5 truncate font-medium leading-tight">
                {current.title}
              </p>
              <p className="text-muted-foreground truncate text-[0.75rem]">
                {current.artist} · {current.album}
              </p>
            </div>
            <span
              className={cn(
                "shrink-0 rounded-full border px-2 py-0.5 font-mono text-[0.625rem] uppercase tracking-wider",
                blocked
                  ? "border-foreground/30 text-foreground"
                  : fromCache
                    ? "border-signal/50 text-signal"
                    : "border-glass-border text-muted-foreground"
              )}
            >
              {!sim.playing && !sim.done
                ? "paused"
                : blocked
                  ? "can't load"
                  : fromCache
                    ? "from cache"
                    : sim.waiting
                      ? "buffering"
                      : "streaming"}
            </span>
          </div>

          <div
            className="bg-foreground/[0.06] relative mt-4 h-2 overflow-hidden rounded-full"
            role="progressbar"
            aria-label="Playback"
            aria-valuemin={0}
            aria-valuemax={duration}
            aria-valuenow={Math.round(sim.position)}
            aria-valuetext={`${formatDuration(sim.position)} of ${formatDuration(duration)}, ${formatDuration(sim.buffered)} buffered`}
          >
            <div
              className="bg-foreground/20 absolute inset-y-0 left-0"
              style={{ width: `${(sim.buffered / duration) * 100}%` }}
            />
            <div
              className="bg-foreground absolute inset-y-0 left-0 rounded-full"
              style={{ width: `${(sim.position / duration) * 100}%` }}
            />
            {!fromCache && (
              <div
                className="bg-signal absolute inset-y-0 w-0.5"
                style={{ left: `calc(${(ahead / duration) * 100}% - 1px)` }}
              />
            )}
          </div>
          <div className="text-faint-foreground mt-1.5 flex justify-between gap-3 font-mono text-[0.6875rem] tabular-nums">
            <span>
              {formatDuration(sim.position)} / {formatDuration(duration)}
            </span>
            <span className={cn(sim.gate && !fromCache && "text-signal")}>
              {fromCache
                ? "whole song on this device"
                : `${Math.floor(sim.buffered - sim.position)} s ahead${sim.gate ? " ✓" : ` of ${SAFE_AHEAD}`}`}
            </span>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={sim.online}
            onClick={() => {
              takeOver()
              once("network")
              setStarted(true)
              commit({ ...simRef.current, online: !sim.online })
            }}
            className={cn(
              "flex h-8 items-center gap-1.5 rounded-full border px-3 text-[0.75rem] font-medium transition-colors",
              sim.online
                ? "border-glass-border hover:border-signal/50"
                : "border-foreground bg-foreground text-background"
            )}
          >
            {sim.online ? (
              <WifiIcon className="size-3.5" />
            ) : (
              <WifiOffIcon className="size-3.5" />
            )}
            {sim.online ? "Online" : "Offline"}
          </button>
          <button
            type="button"
            disabled={!canStall}
            onClick={() => {
              takeOver()
              once("stall")
              commit({ ...simRef.current, stallLeft: STALL_MS })
            }}
            className="border-glass-border hover:border-signal/50 h-8 rounded-full border px-3 text-[0.75rem] transition-colors disabled:pointer-events-none disabled:opacity-40"
          >
            Stall the stream
          </button>
          <button
            type="button"
            onClick={() => {
              once(started ? "replay" : "play")
              runScript()
            }}
            className="bg-foreground text-background ml-auto flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[0.75rem] font-medium"
          >
            {started ? (
              <RotateCcwIcon className="size-3.5" />
            ) : (
              <PlayIcon className="size-3.5" />
            )}
            {started ? "Replay" : "Play the demo"}
          </button>
        </div>

        <ol className="border-glass-border divide-glass-border mt-3 divide-y overflow-hidden rounded-xl border">
          {songs.map((song, i) => {
            const isCurrent = i === sim.current
            const saving = sim.downloading === i
            const label = isCurrent
              ? blocked
                ? "can't load"
                : sim.playing
                  ? "playing"
                  : sim.done
                    ? "played"
                    : "up first"
              : i < sim.current
                ? "played"
                : sim.saved[i]
                  ? "saved"
                  : saving
                    ? `saving ${Math.floor(sim.progress * 100)}%`
                    : !sim.online
                      ? "needs network"
                      : inLine.includes(i)
                        ? sim.gate
                          ? "next in line"
                          : `after ${SAFE_AHEAD} s`
                        : "streams later"
            return (
              <li key={song.index} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    takeOver()
                    once("play-song")
                    setStarted(true)
                    commit(playAt(simRef.current, i))
                  }}
                  aria-current={isCurrent ? "true" : undefined}
                  className={cn(
                    "hover:bg-foreground/[0.03] flex h-11 w-full items-center gap-3 px-3 text-left transition-colors focus-visible:-outline-offset-2",
                    isCurrent && "bg-signal-soft"
                  )}
                >
                  <span
                    className={cn(
                      "w-4 font-mono text-[0.6875rem]",
                      isCurrent ? "text-foreground/80" : "text-faint-foreground"
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[0.8125rem]">
                    {song.title}
                  </span>
                  <span
                    className={cn(
                      "hidden font-mono text-[0.6875rem] sm:inline",
                      isCurrent ? "text-foreground/80" : "text-faint-foreground"
                    )}
                  >
                    {formatDuration(song.duration)}
                  </span>
                  <span
                    className={cn(
                      "w-24 shrink-0 text-right font-mono text-[0.625rem] uppercase tracking-wider",
                      sim.saved[i] && i > sim.current
                        ? "text-signal"
                        : label === "needs network" || isCurrent
                          ? "text-foreground/80"
                          : "text-faint-foreground"
                    )}
                  >
                    {label}
                  </span>
                </button>
                {saving && (
                  <span
                    aria-hidden
                    className="bg-signal absolute bottom-0 left-0 h-0.5"
                    style={{ width: `${sim.progress * 100}%` }}
                  />
                )}
              </li>
            )
          })}
        </ol>

        <p
          className="text-muted-foreground mt-3 min-h-[2.5rem] text-[0.8125rem] leading-snug"
          aria-live="polite"
        >
          {status}
        </p>
      </div>
    </Frame>
  )
}
