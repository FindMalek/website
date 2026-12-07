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

// A collaborator-style cursor: a blue arrow with a name tag, like being in
// someone's design file. The tag says "you" until you point at something,
// then says what clicking does (data-cursor, or a sensible default). Over
// draggable demos it becomes a hand. Mouse and trackpad only; touch, reduced
// motion and forced colours keep the system pointer.
type Mode = "arrow" | "hand" | "text"

function labelFor(el: Element | null): { label: string; mode: Mode } {
  if (!el) return { label: "you", mode: "arrow" }
  if (el.closest(TEXT_INPUT)) return { label: "", mode: "text" }
  const target = el.closest(INTERACTIVE)
  if (!target) return { label: "you", mode: "arrow" }
  const custom = target.getAttribute("data-cursor")
  if (custom)
    return { label: custom, mode: custom === "Drag" ? "hand" : "arrow" }
  const href = target.getAttribute("href")
  if (href?.startsWith("http")) return { label: "Open", mode: "arrow" }
  if (href) return { label: "Go", mode: "arrow" }
  return { label: "Click", mode: "arrow" }
}

export function Cursor() {
  const pointerRef = useRef<HTMLDivElement>(null)
  const tagRef = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState("you")
  const [mode, setMode] = useState<Mode>("arrow")
  const [down, setDown] = useState(false)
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
    const tag = { x: -100, y: -100 }
    let visible = false
    let raf = 0

    // The arrow is exact; the tag trails a little, like a live cursor.
    const loop = () => {
      raf = 0
      tag.x += (target.x - tag.x) * 0.28
      tag.y += (target.y - tag.y) * 0.28
      if (pointerRef.current) {
        pointerRef.current.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`
      }
      if (tagRef.current) {
        tagRef.current.style.transform = `translate3d(${tag.x}px, ${tag.y}px, 0)`
      }
      if (
        Math.abs(target.x - tag.x) > 0.2 ||
        Math.abs(target.y - tag.y) > 0.2
      ) {
        raf = requestAnimationFrame(loop)
      }
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(loop)
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      target.x = event.clientX
      target.y = event.clientY
      if (!visible) {
        visible = true
        tag.x = target.x
        tag.y = target.y
        root.classList.add("cursor-visible")
      }
      const next = labelFor(event.target as Element | null)
      setLabel(next.label)
      setMode(next.mode)
      schedule()
    }
    const onDown = () => setDown(true)
    const onUp = () => setDown(false)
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
        ref={pointerRef}
        className="absolute left-0 top-0 will-change-transform"
      >
        {mode === "text" ? (
          <span className="bg-signal block h-5 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full" />
        ) : mode === "hand" ? (
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            className={`-ml-3 -mt-3 transition-transform duration-150 ${down ? "scale-90" : ""}`}
          >
            <path
              d="M8 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1V4.5a1.5 1.5 0 0 1 3 0V10m0-.5V6a1.5 1.5 0 0 1 3 0v7c0 4-2.5 7-6 7h-1c-2.5 0-4-1.2-5.3-3.2L3 13.4a1.6 1.6 0 0 1 2.6-1.8L8 14"
              fill="white"
              stroke="#151515"
              strokeWidth="1.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            className={`-ml-0.5 -mt-0.5 drop-shadow-[0_1px_2px_rgb(0_0_0/0.25)] transition-transform duration-150 ${down ? "scale-90" : ""}`}
          >
            <path
              d="M2.2 1.6 15.4 7.4c.6.3.6 1.1-.1 1.3l-5.4 1.6-2.3 5.1c-.3.6-1.1.6-1.3-.1L1.3 2.5c-.2-.6.4-1.1.9-.9Z"
              fill="var(--signal)"
              stroke="white"
              strokeWidth="1.2"
            />
          </svg>
        )}
      </div>
      {mode !== "text" && label && (
        <div
          ref={tagRef}
          className="absolute left-0 top-0 will-change-transform"
        >
          <span
            className={`bg-signal absolute left-[14px] top-[16px] whitespace-nowrap rounded-full px-2 py-[3px] text-[11.5px] font-medium leading-[1.3] text-white shadow-sm transition-transform duration-200 ${label === "you" ? "" : "scale-105"}`}
          >
            {label}
          </span>
        </div>
      )}
    </div>
  )
}
