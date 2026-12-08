"use client"

import Link from "next/link"

import { useNowPlaying } from "@/hooks/use-now-playing"

// The "Playing" row of the now strip: a track only while something is live
// on my Navidrome, never the last song. The row is always there, one line
// high, so a track showing up doesn't push the page down.
export function NowPlayingRow({ label }: { label: string }) {
  const { track, answered } = useNowPlaying()

  return (
    <>
      <dt className="text-faint-foreground font-mono text-[0.6875rem] uppercase leading-6 tracking-[0.06em]">
        {label}
      </dt>
      <dd className="h-6 min-w-0 leading-6">
        {!track ? (
          answered && (
            <span className="text-faint-foreground">Nothing right now</span>
          )
        ) : (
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
                  className="bg-signal h-full w-[2px] origin-bottom rounded-full motion-safe:animate-[eq_1s_ease-in-out_infinite]"
                  style={{
                    animationDelay: `${i * 0.18}s`,
                    transform: "scaleY(0.6)",
                  }}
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
        )}
      </dd>
    </>
  )
}
