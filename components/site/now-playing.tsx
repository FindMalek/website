"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

import type { NowPlayingTrack } from "@/lib/navidrome"
import { cn } from "@/lib/utils"

const POLL_MS = 20_000

function ago(iso: string | null) {
  if (!iso) return ""
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (minutes < 60) return `${Math.max(1, minutes)}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 48) return `${hours}h ago`
  return `${Math.round(hours / 24)}d ago`
}

function Bars() {
  return (
    <span aria-hidden className="flex h-3 items-end gap-[2px]">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="bg-signal h-full w-[2px] origin-bottom rounded-full motion-safe:animate-[eq_1s_ease-in-out_infinite]"
          style={{ animationDelay: `${i * 0.18}s`, transform: "scaleY(0.6)" }}
        />
      ))}
    </span>
  )
}

// What I'm listening to on my own Navidrome, through lodesong. Hidden when
// the server isn't configured or doesn't answer.
export function NowPlaying() {
  const [track, setTrack] = useState<NowPlayingTrack | null>(null)

  useEffect(() => {
    let cancelled = false
    const refresh = async () => {
      if (document.visibilityState !== "visible") return
      try {
        const response = await fetch("/api/music/now-playing")
        if (!response.ok) return
        const next = (await response.json()) as NowPlayingTrack | null
        // Nothing playing means nothing shown, not the last song.
        if (!cancelled) setTrack(next?.isLive ? next : null)
      } catch {
        // Keep the last known track.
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
    <Link
      href="/projects/lodesong"
      className="glass group inline-flex max-w-full items-center gap-3 rounded-full py-1.5 pl-1.5 pr-4"
    >
      <span
        className={cn(
          "bg-muted relative size-8 shrink-0 overflow-hidden rounded-full",
          track.isLive && "motion-safe:animate-[spin_8s_linear_infinite]"
        )}
      >
        {track.coverArt && (
          // Proxied through our own route so credentials stay server side.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/api/music/cover/${track.coverArt}`}
            alt=""
            width={32}
            height={32}
            className="h-full w-full object-cover"
          />
        )}
        <span className="bg-background absolute left-1/2 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full" />
      </span>
      <span className="min-w-0 text-[0.8125rem] leading-tight">
        <span className="text-faint-foreground flex items-center gap-1.5 text-[0.6875rem]">
          {track.isLive ? <Bars /> : null}
          {track.isLive
            ? "Listening now, on my own server"
            : `Last played ${ago(track.playedAt)}, on my own server`}
        </span>
        <span className="block truncate">
          {track.title}
          <span className="text-muted-foreground"> · {track.artist}</span>
        </span>
      </span>
    </Link>
  )
}
