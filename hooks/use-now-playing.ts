"use client"

import { useSyncExternalStore } from "react"

import type { NowPlayingTrack } from "@/lib/navidrome"

const POLL_MS = 20_000
const STALE_MS = 60_000

interface NowPlayingState {
  track: NowPlayingTrack | null
  // A request answered and nothing has failed for long, so "no track"
  // means nothing is live
  answered: boolean
}

const INITIAL: NowPlayingState = { track: null, answered: false }

let state = INITIAL
let failingSince: number | null = null
const listeners = new Set<() => void>()
let stopPolling: (() => void) | null = null

function setState(next: NowPlayingState) {
  state = next
  listeners.forEach((listener) => listener())
}

function sameTrack(a: NowPlayingTrack | null, b: NowPlayingTrack | null) {
  if (a === null || b === null) return a === b
  return (
    a.title === b.title &&
    a.artist === b.artist &&
    a.coverArt === b.coverArt &&
    a.kind === b.kind &&
    a.playedAt === b.playedAt
  )
}

// One poll for every component that shows the track.
async function refresh() {
  if (document.visibilityState !== "visible") return
  try {
    const response = await fetch("/api/music/now-playing")
    if (!response.ok) throw new Error(`${response.status}`)
    const next = (await response.json()) as NowPlayingTrack | null
    failingSince = null
    // Nothing playing means nothing shown, not the last song.
    const track = next?.isLive ? next : null
    if (state.answered && sameTrack(state.track, track)) return
    setState({ track, answered: true })
  } catch {
    // Keep the last known track through a short outage, then drop it.
    failingSince ??= Date.now()
    if (state.answered && Date.now() - failingSince >= STALE_MS) {
      setState(INITIAL)
    }
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (!stopPolling) {
    refresh()
    const interval = setInterval(refresh, POLL_MS)
    document.addEventListener("visibilitychange", refresh)
    stopPolling = () => {
      clearInterval(interval)
      document.removeEventListener("visibilitychange", refresh)
    }
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size > 0) return
    stopPolling?.()
    stopPolling = null
  }
}

export function useNowPlaying() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => INITIAL
  )
}
