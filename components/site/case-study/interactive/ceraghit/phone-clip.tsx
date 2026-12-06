"use client"

import { useEffect, useRef, useState } from "react"
import { PauseIcon, PlayIcon } from "lucide-react"
import { useReducedMotion } from "motion/react"

import { track } from "@/lib/track"

// A short screen recording in a phone frame. It plays muted while on screen;
// with reduced motion it stays on the poster until someone presses play.
export function PhoneClip({
  src,
  poster,
  label,
  title,
  caption,
}: {
  src: string
  poster: string
  label: string
  title: string
  caption: string
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const reduceMotion = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = ref.current
    if (!video || paused) return
    // With reduced motion it never starts on its own, but a clip the visitor
    // started still stops once it leaves the screen.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.4) video.pause()
        else if (!reduceMotion) video.play().catch(() => undefined)
      },
      { threshold: 0.4 }
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [reduceMotion, paused])

  const toggle = () => {
    const video = ref.current
    if (!video) return
    track("demo-clip", { clip: title, action: playing ? "pause" : "play" })
    if (playing) {
      setPaused(true)
      video.pause()
    } else {
      setPaused(false)
      video.play().catch(() => undefined)
    }
  }

  return (
    <figure className="not-prose my-10">
      <div className="relative overflow-hidden rounded-[22px] p-3 sm:p-6">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,var(--signal-soft),transparent_60%),linear-gradient(to_bottom,color-mix(in_oklch,var(--foreground)_6%,transparent),color-mix(in_oklch,var(--foreground)_2%,transparent))]"
        />
        <div className="ring-foreground/10 bg-background relative mx-auto aspect-[390/844] w-full max-w-[15rem] overflow-hidden rounded-[22px] shadow-[0_18px_40px_-24px_rgb(0_0_0/0.45)] ring-1 sm:max-w-[16rem] sm:rounded-[26px]">
          <video
            ref={ref}
            src={src}
            poster={poster}
            aria-label={label}
            muted
            loop
            playsInline
            preload="metadata"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className="absolute inset-0 size-full object-cover object-top"
          />
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause the clip" : "Play the clip"}
            className="glass text-foreground absolute bottom-3 right-3 grid size-8 place-items-center rounded-full"
          >
            {playing ? (
              <PauseIcon className="size-3.5" />
            ) : (
              <PlayIcon className="size-3.5" />
            )}
          </button>
        </div>
      </div>
      <figcaption className="mx-auto mt-3 max-w-[16rem] px-1">
        <p className="text-[0.8125rem] font-medium leading-snug">{title}</p>
        <p className="text-muted-foreground mt-0.5 text-[0.75rem] leading-snug">
          {caption}
        </p>
      </figcaption>
    </figure>
  )
}
