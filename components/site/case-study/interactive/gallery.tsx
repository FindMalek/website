"use client"

import { useRef } from "react"
import Image from "next/image"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"

import { track } from "@/lib/track"

interface Item {
  src: string
  alt: string
  caption: string
  // Width over height of the image. Every item shares one height, so this
  // sets its width and nothing gets cropped.
  aspect?: number
  wide?: boolean
}

// A strip you scroll sideways, snapping to each shot; drag with a mouse,
// swipe on a phone, or use the arrows.
export function Gallery({ items, title }: { items: Item[]; title?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; left: number } | null>(null)

  const page = (direction: 1 | -1) => {
    track("demo-gallery", { title: title ?? "gallery" })
    const el = ref.current
    if (!el) return
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" })
  }

  return (
    <div className="not-prose my-10">
      <div className="mb-3 flex items-center justify-between px-1">
        <span className="eyebrow">{title ?? "Swipe through"}</span>
        <div className="flex gap-1">
          {([-1, 1] as const).map((direction) => (
            <button
              key={direction}
              type="button"
              aria-label={direction === -1 ? "Previous" : "Next"}
              onClick={() => page(direction)}
              className="border-glass-border text-muted-foreground hover:text-foreground hover:border-signal/40 grid size-8 place-items-center rounded-full border transition-colors"
            >
              {direction === -1 ? (
                <ArrowLeftIcon className="size-3.5" />
              ) : (
                <ArrowRightIcon className="size-3.5" />
              )}
            </button>
          ))}
        </div>
      </div>
      <div
        ref={ref}
        role="region"
        aria-label={title ?? "Gallery"}
        tabIndex={0}
        data-cursor="Drag"
        className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:scroll-px-0 sm:px-0"
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse" || !ref.current) return
          drag.current = { x: event.clientX, left: ref.current.scrollLeft }
          ref.current.style.scrollSnapType = "none"
        }}
        onPointerMove={(event) => {
          if (!drag.current || !ref.current) return
          ref.current.scrollLeft =
            drag.current.left - (event.clientX - drag.current.x)
        }}
        onPointerUp={() => {
          drag.current = null
          if (ref.current) ref.current.style.scrollSnapType = ""
        }}
        onPointerLeave={() => {
          drag.current = null
          if (ref.current) ref.current.style.scrollSnapType = ""
        }}
      >
        {items.map((item) => {
          const aspect = item.aspect ?? (item.wide ? 1.6 : 0.8)
          return (
            <figure
              key={item.src}
              className="shrink-0 snap-start [--gallery-h:220px] sm:[--gallery-h:320px]"
              style={{ width: `calc(var(--gallery-h) * ${aspect})` }}
            >
              <div className="ring-glass-border bg-muted relative h-[var(--gallery-h)] overflow-hidden rounded-2xl ring-1">
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  draggable={false}
                  unoptimized={item.src.endsWith(".gif")}
                  sizes="(min-width: 640px) 520px, 360px"
                  className="pointer-events-none object-cover"
                />
              </div>
              <figcaption className="text-muted-foreground mt-2 px-1 text-[0.8125rem] leading-snug">
                {item.caption}
              </figcaption>
            </figure>
          )
        })}
      </div>
    </div>
  )
}
