"use client"

import { useEffect, useRef, useState } from "react"
import { PauseIcon, PlayIcon } from "lucide-react"

import { track } from "@/lib/track"

import { Frame } from "./frame"

// A muted product recording that plays while it's on screen, loops, and can
// be paused. Under reduced motion it waits on its poster until played.
export function CaseVideo({
  src,
  webm,
  poster,
  caption,
  aspect = "16/9",
  label,
}: {
  src: string
  webm?: string
  poster: string
  caption?: string
  aspect?: string
  label: string
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const userPaused = useRef(false)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    // Reduced motion never starts it, but a video the visitor started still
    // stops once it leaves the screen.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.5) video.pause()
        else if (!reduce && !userPaused.current) video.play().catch(() => {})
      },
      { threshold: 0.5 }
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [])

  const toggle = () => {
    const video = ref.current
    if (!video) return
    if (video.paused) {
      userPaused.current = false
      video.play().catch(() => {})
      track("demo-video-play", { video: label })
    } else {
      userPaused.current = true
      video.pause()
    }
  }

  return (
    <Frame caption={caption} hint="Real app recording">
      <div className="relative w-full bg-black" style={{ aspectRatio: aspect }}>
        <video
          ref={ref}
          muted
          loop
          playsInline
          preload="metadata"
          poster={poster}
          aria-label={label}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="absolute inset-0 h-full w-full object-cover"
        >
          {webm && <source src={webm} type="video/webm" />}
          <source src={src} type="video/mp4" />
        </video>
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause video" : "Play video"}
          className="glass absolute bottom-3 right-3 grid size-9 place-items-center rounded-full"
        >
          {playing ? (
            <PauseIcon className="size-4" />
          ) : (
            <PlayIcon className="size-4" />
          )}
        </button>
      </div>
    </Frame>
  )
}
