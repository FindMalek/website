"use client"

import { useRef, useState } from "react"
import Image from "next/image"

import { track } from "@/lib/track"

import { Frame } from "./frame"

interface Shot {
  src: string
  alt: string
  label: string
}

// Drag the handle (or use the arrow keys) to wipe between two screenshots.
export function Compare({
  before,
  after,
  caption,
  aspect = "16/10",
}: {
  before: Shot
  after: Shot
  caption?: string
  aspect?: string
}) {
  const [split, setSplit] = useState(50)
  const tracked = useRef(false)
  const ref = useRef<HTMLDivElement>(null)

  const moveTo = (clientX: number) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    setSplit(
      Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100))
    )
  }

  return (
    <Frame caption={caption} hint="Drag to compare">
      <div
        ref={ref}
        className="relative w-full touch-pan-y select-none"
        style={{ aspectRatio: aspect }}
        onPointerDown={(event) => {
          if (!tracked.current) {
            tracked.current = true
            track("demo-compare", { pair: `${before.label}/${after.label}` })
          }
          event.currentTarget.setPointerCapture(event.pointerId)
          moveTo(event.clientX)
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            moveTo(event.clientX)
          }
        }}
        data-cursor="Drag"
      >
        <Image
          src={after.src}
          alt={after.alt}
          fill
          sizes="(min-width: 680px) 640px, 100vw"
          className="object-cover object-top"
        />
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        >
          <Image
            src={before.src}
            alt={before.alt}
            fill
            sizes="(min-width: 680px) 640px, 100vw"
            className="object-cover object-top"
          />
        </div>
        <span className="glass absolute left-3 top-3 rounded-full px-2.5 py-1 text-[0.6875rem] font-medium">
          {before.label}
        </span>
        <span className="glass absolute right-3 top-3 rounded-full px-2.5 py-1 text-[0.6875rem] font-medium">
          {after.label}
        </span>
        <div
          className="bg-signal absolute inset-y-0 w-px"
          style={{ left: `${split}%` }}
        >
          <button
            type="button"
            role="slider"
            aria-label={`${before.label} or ${after.label}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(split)}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft") setSplit((v) => Math.max(0, v - 5))
              if (event.key === "ArrowRight")
                setSplit((v) => Math.min(100, v + 5))
            }}
            className="bg-background border-signal text-signal absolute left-1/2 top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border shadow-lg"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden
            >
              <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>
    </Frame>
  )
}
