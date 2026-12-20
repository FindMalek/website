"use client"

import "@/components/site/night-sky/night-sky.css"

import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

import { NowPlaying } from "@/components/site/now-playing"

type Mode = "waiting" | "live" | "fallback"

export function NightSky() {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [mode, setMode] = useState<Mode>("waiting")
  // The loop sets the earbud's spot before either callback; if its chunk never loads, nothing does.
  const [placed, setPlaced] = useState(false)

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return
    let stop: (() => void) | undefined
    let cancelled = false

    // 100vw counts a classic scrollbar, so the full-bleed margin takes it back off.
    const measure = () =>
      root.style.setProperty(
        "--scrollbar",
        `${window.innerWidth - document.documentElement.clientWidth}px`
      )
    measure()
    window.addEventListener("resize", measure)

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        import("@/components/site/night-sky/night-sky-loop")
          .then(({ startNightSky }) => {
            if (cancelled) return
            stop = startNightSky(
              canvas,
              root,
              () => {
                setMode("live")
                setPlaced(true)
              },
              () => {
                setMode("fallback")
                setPlaced(true)
              }
            )
          })
          .catch(() => {
            if (!cancelled) setMode("fallback")
          })
      },
      { rootMargin: "600px 0px" }
    )
    near.observe(root)

    return () => {
      cancelled = true
      window.removeEventListener("resize", measure)
      near.disconnect()
      stop?.()
    }
  }, [])

  return (
    <div ref={rootRef} className="night-sky">
      <div aria-hidden className="absolute inset-0">
        <canvas
          ref={canvasRef}
          className={cn("night-sky-canvas", mode !== "live" && "opacity-0")}
        />
        {mode === "fallback" && <StillPair />}
        <noscript>
          <StillPair />
        </noscript>
      </div>
      <NowPlaying placed={placed} />
    </div>
  )
}

// Both themes load eagerly so a theme toggle never shows a blank still.
function StillPair() {
  return (
    <>
      {(["light", "dark"] as const).map((theme) => (
        <picture
          key={theme}
          className={cn(
            "night-sky-still",
            theme === "light" ? "dark:hidden" : "hidden dark:block"
          )}
        >
          <source
            media="(max-width: 639px)"
            srcSet={`/footer/night-sky-narrow-${theme}.png`}
          />
          <img
            src={`/footer/night-sky-wide-${theme}.png`}
            alt=""
            decoding="async"
          />
        </picture>
      ))}
    </>
  )
}
