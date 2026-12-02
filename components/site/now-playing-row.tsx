"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

import type { NowPlayingTrack } from "@/lib/navidrome"

const POLL_MS = 30_000

// The "Playing" row of the now strip: only while something is live on my
// Navidrome, never the last song.
export function NowPlayingRow({ label }: { label: string }) {
  const [track, setTrack] = useState<NowPlayingTrack | null>(null)

  useEffect(() => {
    let cancelled = false
    const refresh = async () => {
      if (document.visibilityState !== "visible") return
      try {
        const response = await fetch("/api/music/now-playing")
        if (!response.ok) return
        const next = (await response.json()) as NowPlayingTrack | null
        if (!cancelled) setTrack(next?.isLive ? next : null)
      } catch {
        // Keep whatever is shown.
      }
    }
    refresh()
    const interval = setInterval(refresh, POLL_MS)
    document.addEventListener("visibilitychange", refresh)
    return () => {
      cancelled = true
      clearInterval(interval)
      document.removeEventListener("visibilitychange", refresh)
    }
  }, [])

  if (!track) return null

  return (
    <>
      <dt className="text-faint-foreground font-mono text-[0.6875rem] uppercase leading-6 tracking-[0.06em]">
        {label}
      </dt>
      <dd className="min-w-0 leading-6">
        <Link
          href="/projects/lodesong"
          data-umami-event="now-click"
          data-umami-event-target="playing"
          className="hover:text-foreground group/play flex min-w-0 items-center gap-2 transition-colors"
        >
          <span aria-hidden className="flex h-3 shrink-0 items-end gap-[2px]">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="bg-signal w-[2px] rounded-full motion-safe:animate-[eq_1s_ease-in-out_infinite]"
                style={{ animationDelay: `${i * 0.18}s`, height: "60%" }}
              />
            ))}
          </span>
          <span className="truncate">
            {track.title}
            <span className="text-faint-foreground"> · {track.artist}</span>
          </span>
          <span className="text-faint-foreground hidden shrink-0 sm:inline">
            on lodesong
          </span>
        </Link>
      </dd>
    </>
  )
}
