"use client"

import { useSyncExternalStore } from "react"

import type { NowPlayingTrack } from "@/lib/navidrome"

const POLL_MS = 20_000

interface NowPlayingState {
  track: NowPlayingTrack | null
  // At least one request has finished, so "no track" means nothing is live
  loaded: boolean
}

const INITIAL: NowPlayingState = { track: null, loaded: false }

let state = INITIAL
const listeners = new Set<() => void>()
let stopPolling: (() => void) | null = null

function setState(next: NowPlayingState) {
  state = next
  listeners.forEach((listener) => listener())
}

// One poll for every component that shows the track.
async function refresh() {
  if (document.visibilityState !== "visible") return
  try {
    const response = await fetch("/api/music/now-playing")
    if (!response.ok) throw new Error(`${response.status}`)
    const next = (await response.json()) as NowPlayingTrack | null
    // Nothing playing means nothing shown, not the last song.
    setState({ track: next?.isLive ? next : null, loaded: true })
  } catch {
    // Keep the last known track.
    if (!state.loaded) setState({ ...state, loaded: true })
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
