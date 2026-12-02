"use client"

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"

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

// A collaborator-style cursor: a blue arrow like being in someone's design
// file. It only grows a name tag where the tag says something the page
// doesn't (data-cursor, e.g. "Open case study" or "Drag"), and that tag stays
// inside the labelled area so it never sits on text. Other controls just get
// a bigger arrow. Mouse and trackpad only; touch, reduced motion and forced
// colours keep the system pointer.
type Mode = "arrow" | "point" | "hand" | "text"

interface Hit {
  label: string
  mode: Mode
  box: Element | null
}

const IDLE: Hit = { label: "", mode: "arrow", box: null }

function hitFor(el: Element | null): Hit {
  if (!el) return IDLE
  if (el.closest(TEXT_INPUT)) return { label: "", mode: "text", box: null }
  const target = el.closest(INTERACTIVE)
  if (!target) return IDLE
  const custom = target.getAttribute("data-cursor")
  if (custom)
    return {
      label: custom,
      mode: custom === "Drag" ? "hand" : "arrow",
      box: target,
    }
  return { label: "", mode: "point", box: null }
}

export function Cursor() {
  const pointerRef = useRef<HTMLDivElement>(null)
  const tagRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)
  const placeRef = useRef<() => void>(null)
  const [label, setLabel] = useState("")
  const [mode, setMode] = useState<Mode>("arrow")
  const [down, setDown] = useState(false)
  const enabled = useSyncExternalStore(
    subscribePointer,
    readPointer,
    () => false
  )

  useLayoutEffect(() => {
    placeRef.current?.()
  }, [label])

  useEffect(() => {
    if (!enabled) return
    const root = document.documentElement
    root.classList.add("has-cursor")

    const target = { x: -100, y: -100 }
    const goal = { x: -100, y: -100 }
    const tag = { x: -100, y: -100 }
    let box: Element | null = null
    let visible = false
    let raf = 0

    // The arrow is exact; the tag trails a little, like a live cursor.
    const loop = () => {
      raf = 0
      tag.x += (goal.x - tag.x) * 0.28
      tag.y += (goal.y - tag.y) * 0.28
      if (pointerRef.current) {
        pointerRef.current.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`
      }
      if (tagRef.current) {
        tagRef.current.style.transform = `translate3d(${tag.x}px, ${tag.y}px, 0)`
      }
      if (Math.abs(goal.x - tag.x) > 0.2 || Math.abs(goal.y - tag.y) > 0.2) {
        raf = requestAnimationFrame(loop)
      }
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(loop)
    }

    // Below and right of the tip, flipped to the other side when that would
    // spill out of the labelled area onto whatever is around it.
    const place = () => {
      goal.x = target.x + 14
      goal.y = target.y + 16
      const pill = pillRef.current
      if (box && pill) {
        const area = box.getBoundingClientRect()
        const width = pill.offsetWidth
        const height = pill.offsetHeight
        if (goal.x + width > area.right - 6) goal.x = target.x - width - 6
        if (goal.y + height > area.bottom - 6) goal.y = target.y - height - 6
      }
      schedule()
    }
    placeRef.current = place

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      target.x = event.clientX
      target.y = event.clientY
      const hit = hitFor(event.target as Element | null)
      box = hit.box
      setLabel(hit.label)
      setMode(hit.mode)
      place()
      if (!visible) {
        visible = true
        tag.x = goal.x
        tag.y = goal.y
        root.classList.add("cursor-visible")
      }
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
      placeRef.current = null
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
            className={`-ml-0.5 -mt-0.5 origin-top-left drop-shadow-[0_1px_2px_rgb(0_0_0/0.25)] transition-transform duration-150 ${down ? "scale-90" : mode === "point" ? "scale-[1.2]" : ""}`}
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
      <div ref={tagRef} className="absolute left-0 top-0 will-change-transform">
        {mode !== "text" && label && (
          <span
            ref={pillRef}
            className="bg-signal block whitespace-nowrap rounded-full px-2 py-[3px] text-[11.5px] font-medium leading-[1.3] text-white shadow-sm"
          >
            {label}
          </span>
        )}
      </div>
    </div>
  )
}
