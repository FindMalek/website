"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"

const INTERACTIVE = "a,button,[role=button],summary,label,select,[data-cursor]"
const TEXT_INPUT = "input,textarea,[contenteditable=true]"
const QUERIES = [
  "(hover: hover) and (pointer: fine)",
  "(prefers-reduced-motion: no-preference)",
  // Forced colours and large system pointers stay the user's own.
  "(forced-colors: none)",
]

function readPointer() {
  return QUERIES.every((query) => window.matchMedia(query).matches)
}

function subscribePointer(onChange: () => void) {
  const lists = QUERIES.map((query) => window.matchMedia(query))
  lists.forEach((list) => list.addEventListener("change", onChange))
  return () =>
    lists.forEach((list) => list.removeEventListener("change", onChange))
}

// A small star with a ring that trails it. The ring opens up over anything
// clickable and shows a word when the element asks for one (data-cursor).
// Mouse and trackpad only; touch and reduced motion keep the system cursor.
export function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState("")
  const [state, setState] = useState<"idle" | "hover" | "text" | "down">("idle")
  const enabled = useSyncExternalStore(
    subscribePointer,
    readPointer,
    () => false
  )

  useEffect(() => {
    if (!enabled) return
    const root = document.documentElement
    root.classList.add("has-cursor")

    const target = { x: -100, y: -100 }
    const ring = { x: -100, y: -100 }
    let visible = false
    let raf = 0

    const loop = () => {
      ring.x += (target.x - ring.x) * 0.2
      ring.y += (target.y - ring.y) * 0.2
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0)`
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      target.x = event.clientX
      target.y = event.clientY
      if (!visible) {
        visible = true
        ring.x = target.x
        ring.y = target.y
        root.classList.add("cursor-visible")
      }
      const el = event.target as Element | null
      if (el?.closest(TEXT_INPUT)) {
        setState("text")
        setLabel("")
        return
      }
      const interactive = el?.closest(INTERACTIVE)
      setLabel(interactive?.getAttribute("data-cursor") ?? "")
      setState((current) =>
        current === "down" ? current : interactive ? "hover" : "idle"
      )
    }
    const onDown = () => setState("down")
    const onUp = () => setState("idle")
    const onLeave = () => {
      visible = false
      root.classList.remove("cursor-visible")
    }

    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerdown", onDown)
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onUp)
    window.addEventListener("dragend", onUp)
    document.documentElement.addEventListener("pointerleave", onLeave)

    return () => {
      cancelAnimationFrame(raf)
      root.classList.remove("has-cursor", "cursor-visible")
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
      window.removeEventListener("dragend", onUp)
      document.documentElement.removeEventListener("pointerleave", onLeave)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div
      aria-hidden
      className="site-cursor pointer-events-none fixed inset-0 z-[100] print:hidden"
    >
      <div
        ref={ringRef}
        className="absolute left-0 top-0 will-change-transform"
      >
        <div
          data-state={state}
          className="border-foreground/40 bg-foreground/0 text-background data-[state=hover]:border-signal/70 data-[state=down]:border-signal flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-[width,height,background-color,border-color,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-[state=down]:size-6 data-[state=hover]:size-11 data-[state=idle]:size-7 data-[state=text]:size-0"
          style={
            label
              ? {
                  width: "auto",
                  height: "1.75rem",
                  padding: "0 0.75rem",
                  backgroundColor: "var(--foreground)",
                  borderColor: "transparent",
                }
              : undefined
          }
        >
          {label && (
            <span className="whitespace-nowrap text-[0.6875rem] font-medium">
              {label}
            </span>
          )}
        </div>
      </div>
      <div ref={dotRef} className="absolute left-0 top-0 will-change-transform">
        <div
          className={
            state === "text"
              ? "bg-signal h-5 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full"
              : label
                ? "size-0"
                : "bg-foreground size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_0_8px_var(--signal)]"
          }
        />
      </div>
    </div>
  )
}
