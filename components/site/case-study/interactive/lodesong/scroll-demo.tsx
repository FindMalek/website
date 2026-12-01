"use client"

import { useLayoutEffect, useRef, useState } from "react"

import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

import { Frame } from "../frame"
import { formatDuration, getLibrary } from "./library"

const ROW = 40
const OVERSCAN = 8
const JUMPS = [1, 1512, 5000, 10000]

// 10,000 rows in a box. Only the ones on screen, plus 8 on each side like
// lodesong's virtualizer, exist in the page. The counter reads the DOM.
export function LodesongScroll() {
  const [songs] = useState(getLibrary)
  const total = songs.length

  const scroller = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const counter = useRef<HTMLSpanElement>(null)
  const firstRow = useRef<HTMLSpanElement>(null)
  const frame = useRef(0)
  const tracked = useRef(new Set<string>())
  const renderStarted = useRef<number | null>(null)

  const [scrollTop, setScrollTop] = useState(0)
  const [height, setHeight] = useState(360)
  const [all, setAll] = useState(false)
  const [allTook, setAllTook] = useState<number | null>(null)

  const once = (action: string) => {
    if (tracked.current.has(action)) return
    tracked.current.add(action)
    track("demo-lodesong-scroll", { action })
  }

  const start = all ? 0 : Math.max(0, Math.floor(scrollTop / ROW) - OVERSCAN)
  const end = all
    ? total
    : Math.min(total, Math.ceil((scrollTop + height) / ROW) + OVERSCAN)

  useLayoutEffect(() => {
    const element = scroller.current
    if (!element) return
    const observer = new ResizeObserver(() => setHeight(element.clientHeight))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // Read what is really in the page after every render.
  useLayoutEffect(() => {
    if (counter.current && list.current)
      counter.current.textContent =
        list.current.childElementCount.toLocaleString("en-US")
    if (firstRow.current)
      firstRow.current.textContent = (
        Math.min(total - 1, Math.floor(scrollTop / ROW)) + 1
      ).toLocaleString("en-US")
    if (renderStarted.current !== null) {
      const began = renderStarted.current
      renderStarted.current = null
      requestAnimationFrame(() =>
        setTimeout(() => setAllTook(performance.now() - began), 0)
      )
    }
  })

  const jump = (row: number) => {
    once("jump")
    scroller.current?.scrollTo({ top: (row - 1) * ROW })
  }

  // The click's own timestamp, on the same clock as performance.now().
  const toggleAll = (clickedAt: number) => {
    once(all ? "virtualize" : "render-all")
    if (!all) {
      setAllTook(null)
      renderStarted.current = clickedAt
    }
    setAll(!all)
  }

  return (
    <Frame
      caption="The same 10,000 generated songs, in a box. Scroll it, fling it, or jump around: the counter is read from the page after every render."
      hint="Scroll or jump"
    >
      <div className="border-glass-border flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b px-3 py-2.5 sm:px-4">
        <p className="text-[0.8125rem]">
          <span className="eyebrow mr-2">In the page</span>
          <span ref={counter} className="text-signal font-mono tabular-nums">
            0
          </span>{" "}
          <span className="text-muted-foreground">
            of {total.toLocaleString("en-US")} rows
          </span>
        </p>
        <p className="text-muted-foreground text-[0.75rem]">
          Row <span ref={firstRow} className="font-mono tabular-nums" /> at the
          top
        </p>
      </div>

      <div
        ref={scroller}
        tabIndex={0}
        role="region"
        aria-label="10,000 songs, scrollable"
        onScroll={(event) => {
          const top = event.currentTarget.scrollTop
          if (top > ROW * 20) once("scroll")
          cancelAnimationFrame(frame.current)
          frame.current = requestAnimationFrame(() => setScrollTop(top))
        }}
        className="focus-visible:ring-signal/60 relative h-[20rem] overflow-y-auto overscroll-contain outline-none focus-visible:ring-2 focus-visible:ring-inset sm:h-[22.5rem]"
      >
        <div
          ref={list}
          role="list"
          className="relative"
          style={{ height: total * ROW }}
        >
          {songs.slice(start, end).map((song) => (
            <div
              key={song.index}
              role="listitem"
              aria-posinset={song.index + 1}
              aria-setsize={total}
              className="border-glass-border absolute inset-x-0 top-0 grid grid-cols-[3.25rem_1fr_2.75rem] items-center gap-3 border-b px-3 text-[0.8125rem] sm:grid-cols-[3.75rem_1.2fr_1fr_3rem] sm:px-4"
              style={{
                height: ROW,
                transform: `translateY(${song.index * ROW}px)`,
              }}
            >
              <span className="text-faint-foreground font-mono text-[0.6875rem] tabular-nums">
                {(song.index + 1).toLocaleString("en-US")}
              </span>
              <span className="truncate">{song.title}</span>
              <span className="text-muted-foreground hidden truncate sm:block">
                {song.artist}
              </span>
              <span className="text-faint-foreground text-right font-mono text-[0.6875rem]">
                {formatDuration(song.duration)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="border-glass-border flex flex-wrap items-center gap-1.5 border-t px-3 py-2.5 sm:px-4">
        <span className="eyebrow mr-1">Jump to</span>
        {JUMPS.map((row) => (
          <button
            key={row}
            type="button"
            onClick={() => jump(row)}
            className="border-glass-border hover:border-signal/50 text-muted-foreground hover:text-foreground rounded-full border px-2.5 py-1 font-mono text-[0.6875rem] transition-colors"
          >
            {row.toLocaleString("en-US")}
          </button>
        ))}
        <button
          type="button"
          onClick={(event) => toggleAll(event.timeStamp)}
          aria-pressed={all}
          className={cn(
            "ml-auto rounded-full border px-3 py-1 text-[0.75rem] transition-colors",
            all
              ? "border-signal/60 text-foreground"
              : "border-glass-border text-muted-foreground hover:text-foreground hover:border-signal/50"
          )}
        >
          {all ? "Back to the window" : "Render all 10,000"}
        </button>
      </div>
      <p
        className="text-muted-foreground border-glass-border min-h-[2.75rem] border-t px-3 py-2.5 text-[0.75rem] leading-snug sm:px-4"
        aria-live="polite"
      >
        {all
          ? allTook === null
            ? "Putting every row in the page…"
            : `All 10,000 rows took ${Math.round(allTook)} ms to render and paint on this device, and they all stay in the page while you scroll.`
          : "The window is the rows you can see plus 8 above and below, like lodesong's virtualizer. Its e2e test fails if the songs page ever holds more than 60."}
      </p>
    </Frame>
  )
}
