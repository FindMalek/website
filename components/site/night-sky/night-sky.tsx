"use client"

import "@/components/site/night-sky/night-sky.css"

import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

type Mode = "waiting" | "live" | "fallback"

// Me on the grass with a cigarette and earphones in, a tree in the wind and a
// big radio dish, all in the galaxy banner's dots. The scene's code loads
// only when the footer comes near, and draws only while it is on screen.
export function NightSky() {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [mode, setMode] = useState<Mode>("waiting")

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return
    let stop: (() => void) | undefined
    let cancelled = false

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
              () => setMode("live"),
              () => setMode("fallback")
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
      near.disconnect()
      stop?.()
    }
  }, [])

  return (
    <div ref={rootRef} aria-hidden className="night-sky">
      <canvas
        ref={canvasRef}
        className={cn("night-sky-canvas", mode !== "live" && "opacity-0")}
      />
      {mode === "fallback" && <StillPair />}
      <noscript>
        <StillPair />
      </noscript>
    </div>
  )
}

// The same scene drawn once by scripts/night-sky-still.mjs, for browsers
// without WebGL or with scripts off.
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
            loading="lazy"
            decoding="async"
          />
        </picture>
      ))}
    </>
  )
}
