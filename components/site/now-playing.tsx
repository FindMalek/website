"use client"

import { useEffect, useId, useRef, useState } from "react"
import { ArrowUpRightIcon } from "lucide-react"

import { useNowPlaying } from "@/hooks/use-now-playing"
import { cn } from "@/lib/utils"

import { Link } from "@/components/site/link"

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

// Sits on the earbud of the figure in the footer scene (--ear-x/--ear-y come
// from night-sky-loop). Only there while a track is live on my Navidrome; the
// scene draws notes off the bud whenever this has a child.
export function NowPlaying({ placed }: { placed: boolean }) {
  const { track } = useNowPlaying()
  const [open, setOpen] = useState(false)
  // Escape hides the card even while hovered or focused, until the bud is reached again.
  const [dismissed, setDismissed] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const cardId = useId()
  const live = !!track

  useEffect(() => {
    if (!live) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target
      if (target instanceof Node && rootRef.current?.contains(target)) return
      setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setOpen(false)
      setDismissed(true)
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [live])

  return (
    <div
      ref={rootRef}
      data-now-playing
      className={cn(
        "pointer-events-auto absolute left-[var(--ear-x,30%)] top-[var(--ear-y,75%)]",
        !placed && "invisible"
      )}
    >
      {track && (
        <div className="group">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={cardId}
            aria-label={`Now playing on my headphones: ${track.title} by ${track.artist}`}
            data-cursor="Now playing"
            onFocus={() => setDismissed(false)}
            onPointerEnter={() => setDismissed(false)}
            onClick={() => {
              setDismissed(false)
              setOpen((value) => !value)
            }}
            className="focus-visible:ring-signal absolute size-11 -translate-x-1/2 -translate-y-1/2 rounded-full outline-none focus-visible:ring-2"
          />
          <div
            id={cardId}
            className={cn(
              "absolute bottom-[22px] left-0 -translate-x-6 pb-4 opacity-0 transition-[opacity,translate] duration-200 motion-reduce:transition-none",
              "pointer-events-none translate-y-1 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100",
              open && "pointer-events-auto translate-y-0 opacity-100",
              dismissed && "pointer-events-none! opacity-0!"
            )}
          >
            <Link
              href="/projects/lodesong"
              data-umami-event="now-click"
              data-umami-event-target="playing"
              className="glass group/card relative flex w-max max-w-[min(18rem,calc(100vw-3rem))] items-center gap-3 rounded-2xl py-2 pl-2 pr-3.5"
            >
              <span className="bg-muted relative size-9 shrink-0 overflow-hidden rounded-full motion-safe:animate-[spin_8s_linear_infinite]">
                {track.coverArt && (
                  // Proxied through our own route so credentials stay server side.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`/api/music/cover/${track.coverArt}`}
                    alt=""
                    width={36}
                    height={36}
                    className="h-full w-full object-cover"
                  />
                )}
                <span className="bg-background absolute left-1/2 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full" />
              </span>
              <span className="min-w-0 text-[0.8125rem] leading-tight">
                <span className="text-faint-foreground flex items-center gap-1.5 text-[0.6875rem]">
                  <Bars />
                  In my ears, from my own server
                </span>
                <span className="mt-0.5 block truncate">
                  {track.title}
                  <span className="text-muted-foreground">
                    {" "}
                    · {track.artist}
                  </span>
                </span>
              </span>
              <ArrowUpRightIcon
                aria-hidden
                className="text-faint-foreground group-hover/card:text-signal size-3.5 shrink-0"
              />
              <span
                aria-hidden
                className="bg-glass-border pointer-events-none absolute -bottom-8 left-6 h-8 w-px"
              />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
