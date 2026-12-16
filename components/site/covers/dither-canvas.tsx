"use client"

import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

import {
  FIELDS,
  type Field,
  type FieldName,
} from "@/components/site/covers/fields"

// Same cell size and matrix as the galaxy banner, so the covers share its grain.
const CELL_CSS_PX = 2
const LEVELS = 3
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

function loadSampler(src: string) {
  return new Promise<(x: number, y: number) => number>((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const off = document.createElement("canvas")
      off.width = img.naturalWidth
      off.height = img.naturalHeight
      const ctx = off.getContext("2d", { willReadFrequently: true })
      if (!ctx) return reject(new Error("no 2d context"))
      ctx.drawImage(img, 0, 0)
      const { data, width, height } = ctx.getImageData(
        0,
        0,
        off.width,
        off.height
      )
      // A 3x3 box average: the source is a few pixels per dither cell.
      // Transparent pixels (a cut-out backdrop) come back as -1.
      resolve((x, y) => {
        const cx = Math.min(width - 1, Math.max(0, Math.floor(x * width)))
        const cy = Math.min(height - 1, Math.max(0, Math.floor(y * height)))
        if (data[(cy * width + cx) * 4 + 3] < 128) return -1
        let sum = 0
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const px = Math.min(width - 1, Math.max(0, cx + dx))
            const py = Math.min(height - 1, Math.max(0, cy + dy))
            sum += data[(py * width + px) * 4]
          }
        }
        return sum / 9 / 255
      })
    }
    img.onerror = reject
    img.src = src
  })
}

// Painted once when near the viewport, then again only on resize or a theme
// switch: no loop, so there is nothing to pause offscreen or under reduced
// motion.
export function DitherCanvas({
  field,
  className,
}: {
  // A custom field must keep its identity across renders (useMemo).
  field: FieldName | Field
  className?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const { image, paint } = typeof field === "string" ? FIELDS[field] : field
    let sample: ((x: number, y: number) => number) | undefined
    let cancelled = false
    let painted = ""

    const draw = () => {
      const { width, height } = canvas.getBoundingClientRect()
      const cols = Math.max(1, Math.round(width / CELL_CSS_PX))
      const rows = Math.max(1, Math.round(height / CELL_CSS_PX))
      const dark = document.documentElement.classList.contains("dark")
      const key = `${cols}x${rows} ${dark} ${Boolean(sample)}`
      if (key === painted) return
      painted = key
      canvas.width = cols
      canvas.height = rows
      const ink = new Float32Array(cols * rows)
      const accent = new Float32Array(cols * rows)
      paint({
        cols,
        rows,
        ink,
        accent,
        image: sample,
        dark,
      })

      // Four tones like the galaxy: off, and three inks the Bayer matrix
      // dithers between.
      const inks = [new Path2D(), new Path2D(), new Path2D()]
      const accentPath = new Path2D()
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c
          const threshold = (BAYER4[(r & 3) * 4 + (c & 3)] + 0.5) / 16
          if (accent[i] > threshold) {
            accentPath.rect(c, r, 1, 1)
            continue
          }
          const scaled = Math.min(1, ink[i]) * LEVELS
          const level = Math.min(
            LEVELS,
            Math.floor(scaled) + (scaled % 1 > threshold ? 1 : 0)
          )
          if (level > 0) inks[level - 1].rect(c, r, 1, 1)
        }
      }
      const style = getComputedStyle(canvas)
      ctx.clearRect(0, 0, cols, rows)
      ctx.fillStyle = style.color
      inks.forEach((path, i) => {
        ctx.globalAlpha = (i + 1) / LEVELS
        ctx.fill(path)
      })
      ctx.globalAlpha = 1
      ctx.fillStyle = style.getPropertyValue("--signal").trim() || style.color
      ctx.fill(accentPath)
      canvas.dataset.painted = ""
    }

    let started = false
    const start = () => {
      started = true
      if (!image) return draw()
      loadSampler(image)
        .then((sampler) => {
          if (cancelled) return
          sample = sampler
          draw()
        })
        .catch(() => {})
    }

    // Nothing is painted, and no photo fetched, until the cover is near.
    const near = new IntersectionObserver(
      // A hash jump can batch a stale "out" record before the "in" one.
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        near.disconnect()
        start()
      },
      { rootMargin: "400px" }
    )
    near.observe(canvas)
    const redraw = () => {
      if (started) draw()
    }
    const resize = new ResizeObserver(redraw)
    resize.observe(canvas)
    const theme = new MutationObserver(redraw)
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })
    return () => {
      cancelled = true
      near.disconnect()
      resize.disconnect()
      theme.disconnect()
    }
  }, [field])

  // Until the canvas paints (or without JS) a flat dotted tone stands in,
  // so the cover never looks empty.
  return (
    <>
      <canvas
        ref={ref}
        aria-hidden
        className={cn(
          "peer pointer-events-none absolute inset-0 h-full w-full [image-rendering:pixelated]",
          className
        )}
      />
      <div
        aria-hidden
        className="bg-foreground/10 dither-25 pointer-events-none absolute inset-0 peer-data-[painted]:hidden"
      />
    </>
  )
}
