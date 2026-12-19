"use client"

import { useEffect, useMemo, useRef, useState } from "react"

import { cn } from "@/lib/utils"
import { LAND } from "@/lib/world-land"

import { DitherCanvas } from "@/components/site/covers/dither-canvas"
import type { Field } from "@/components/site/covers/fields"

export interface MapPoint {
  city: string
  latitude: number
  longitude: number
  kind: "home" | "stop" | "current"
}

export interface MapRoute {
  points: Pick<MapPoint, "latitude" | "longitude">[]
  ongoing: boolean
}

const ASPECT = 16 / 9
const MIN_HEIGHT_DEG = 34
const PADDING = 0.14

let landGrid: Uint8Array | undefined
function decodeLand() {
  if (landGrid) return landGrid
  const grid = new Uint8Array(LAND.cols * LAND.rows)
  LAND.data.split(",").forEach((line, r) => {
    let c = 0
    let land = 0
    for (let i = 0; i < line.length; i += 2) {
      const run = parseInt(line.slice(i, i + 2), 36)
      if (land) grid.fill(1, r * LAND.cols + c, r * LAND.cols + c + run)
      c += run
      land ^= 1
    }
  })
  landGrid = grid
  return grid
}

function landAt(lon: number, lat: number) {
  const grid = decodeLand()
  const x = (lon + 180) / LAND.step - 0.5
  const y = (LAND.top - lat) / LAND.step - 0.5
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const at = (c: number, r: number) =>
    r < 0 || r >= LAND.rows
      ? 0
      : grid[r * LAND.cols + (((c % LAND.cols) + LAND.cols) % LAND.cols)]
  const fx = x - x0
  const fy = y - y0
  const top = at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx
  const bottom = at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx
  return top * (1 - fy) + bottom * fy
}

// Equirectangular, with longitude squeezed by the cosine of the middle
// latitude so the tropics don't look stretched. The view fits every point.
function fitView(points: MapPoint[]) {
  const lats = points.map((p) => p.latitude)
  const midLat = (Math.max(...lats) + Math.min(...lats)) / 2
  const k = Math.cos((midLat * Math.PI) / 180)
  const xs = points.map((p) => p.longitude * k)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...lats)
  const maxY = Math.max(...lats)
  let height = Math.max(
    MIN_HEIGHT_DEG,
    (maxY - minY) * (1 + 2 * PADDING),
    ((maxX - minX) * (1 + 2 * PADDING)) / ASPECT
  )
  height = Math.min(height, 150)
  const width = height * ASPECT
  const left = (minX + maxX) / 2 - width / 2
  const top = (minY + maxY) / 2 + height / 2
  return {
    // 0..1 across the frame, both ways.
    project: (lon: number, lat: number) => ({
      x: (lon * k - left) / width,
      y: (top - lat) / height,
    }),
    unproject: (x: number, y: number) => ({
      lon: (left + x * width) / k,
      lat: top - y * height,
    }),
  }
}

// A sparse grid of land dots, one every few cells, with the sea left empty.
const DOT_EVERY = 2

function landField(unproject: ReturnType<typeof fitView>["unproject"]) {
  const field: Field = {
    paint: ({ cols, rows, ink }) => {
      for (let r = 1; r < rows; r += DOT_EVERY) {
        for (let c = 1; c < cols; c += DOT_EVERY) {
          const { lon, lat } = unproject((c + 0.5) / cols, (r + 0.5) / rows)
          if (landAt(lon, lat) >= 0.5) ink[r * cols + c] = 1
        }
      }
    },
  }
  return field
}

// A gentle bow between two stops, in frame units.
function arc(
  a: { x: number; y: number },
  b: { x: number; y: number },
  bend = 0.18
) {
  const dx = (b.x - a.x) * ASPECT
  const dy = b.y - a.y
  const mx = (a.x + b.x) / 2
  const my = (a.y + b.y) / 2
  const cx = mx + (dy * bend) / ASPECT
  const cy = my - dx * bend
  // Rounded so the server and the browser agree on the path when hydrating.
  const at = (x: number, y: number) =>
    `${(x * 100).toFixed(3)} ${(y * 100).toFixed(3)}`
  return `M ${at(a.x, a.y)} Q ${at(cx, cy)} ${at(b.x, b.y)}`
}

type Placed = MapPoint & { x: number; y: number }

const RANK: Record<MapPoint["kind"], number> = { current: 0, home: 1, stop: 2 }
const FLIP_AT = 0.75

// About 7px a character, in frame units of the measured map width.
const CHAR_PX = 7
// What the server assumes before the browser measures: the desktop column.
const DEFAULT_WIDTH = 680

// Rough label bounds in frame units.
function labelBox({ x, y, city }: Placed, flipped: boolean, charWidth: number) {
  const width = (city.length + 1) * charWidth
  return flipped
    ? {
        left: x - 0.02 - width,
        right: x - 0.01,
        top: y - 0.04,
        bottom: y + 0.04,
      }
    : { left: x + 0.01, right: x + 0.02 + width, top: y, bottom: y + 0.08 }
}

type Box = ReturnType<typeof labelBox>

const overlaps = (a: Box, b: Box) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom

// Labels go to now, home, then the latest visits; a label that fits neither side is dropped.
function toMarkers(placed: Placed[], charWidth: number) {
  const byPlace = new Map<string, Placed & { order: number }>()
  placed.forEach((point, order) => {
    const key = `${point.latitude},${point.longitude}`
    const seen = byPlace.get(key)
    const kept =
      seen && RANK[seen.kind] <= RANK[point.kind]
        ? seen
        : { ...point, city: seen?.city ?? point.city }
    byPlace.set(key, { ...kept, order })
  })
  const markers = [...byPlace.values()].map((point) => ({
    ...point,
    labelled: false,
    flipped: point.x > FLIP_AT,
  }))
  const byPriority = markers.toSorted(
    (a, b) => RANK[a.kind] - RANK[b.kind] || b.order - a.order
  )
  const placedLabels: Box[] = []
  for (const marker of byPriority) {
    const sides = marker.flipped ? [true] : [false, true]
    const side = sides.find((flipped) => {
      const box = labelBox(marker, flipped, charWidth)
      const dot = (m: Placed): Box => ({
        left: m.x - 0.005,
        right: m.x + 0.005,
        top: m.y - 0.01,
        bottom: m.y + 0.01,
      })
      return (
        box.left >= 0 &&
        box.right <= 1 &&
        !placedLabels.some((other) => overlaps(box, other)) &&
        !markers.some((other) => other !== marker && overlaps(box, dot(other)))
      )
    })
    if (side === undefined) continue
    marker.labelled = true
    marker.flipped = side
    placedLabels.push(labelBox(marker, side, charWidth))
  }
  return markers
}

// A leg shared by several trips is drawn once, as bright as its latest trip.
function toLegs(
  routes: MapRoute[],
  project: ReturnType<typeof fitView>["project"]
) {
  const legs = new Map<string, { d: string; opacity: number }>()
  routes.forEach(({ points, ongoing }, r) => {
    const recent = r === routes.length - 1 ? 0.5 : 0.15
    const placed = points.map((p) => project(p.longitude, p.latitude))
    placed.slice(1).forEach((point, i) => {
      const from = placed[i]
      const isLast = i === placed.length - 2
      const key = [points[i], points[i + 1]]
        .map((p) => `${p.latitude},${p.longitude}`)
        .join(" ")
      legs.set(key, {
        d: arc(from, point),
        opacity: ongoing ? (isLast ? 0.7 : 0.5) : recent,
      })
    })
  })
  return [...legs.entries()]
}

export function TravelMap({
  points,
  routes,
  className,
}: {
  points: MapPoint[]
  routes: MapRoute[]
  className?: string
}) {
  const view = useMemo(() => fitView(points), [points])
  const field = useMemo(() => landField(view.unproject), [view])
  const placed = points.map((point) => ({
    ...point,
    ...view.project(point.longitude, point.latitude),
  }))
  const frame = useRef<HTMLDivElement>(null)
  const [frameWidth, setFrameWidth] = useState(DEFAULT_WIDTH)
  useEffect(() => {
    const el = frame.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) =>
      setFrameWidth(Math.round(entry.contentRect.width) || DEFAULT_WIDTH)
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const markers = toMarkers(placed, CHAR_PX / frameWidth)
  const legs = toLegs(routes, view.project)

  return (
    <div
      ref={frame}
      aria-hidden
      className={cn(
        "border-glass-border relative isolate aspect-[16/9] w-full overflow-hidden rounded-xl border",
        className
      )}
    >
      <DitherCanvas field={field} className="text-foreground/25" />
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="text-foreground absolute inset-0 h-full w-full overflow-visible"
      >
        {legs.map(([key, { d, opacity }]) => (
          <path
            key={key}
            d={d}
            fill="none"
            stroke="currentColor"
            strokeWidth={1}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            opacity={opacity}
          />
        ))}
      </svg>
      {markers.map((point) => (
        <span
          key={`${point.city} ${point.latitude} ${point.longitude}`}
          className="absolute"
          style={{
            left: `${(point.x * 100).toFixed(2)}%`,
            top: `${(point.y * 100).toFixed(2)}%`,
          }}
        >
          <span
            className={cn(
              "absolute block -translate-x-1/2 -translate-y-1/2 rounded-full",
              point.kind === "home" &&
                "border-foreground bg-background size-2.5 border-[1.5px]",
              point.kind === "stop" && "bg-foreground/70 size-1.5",
              point.kind === "current" &&
                "bg-signal ring-signal-soft size-2 ring-4"
            )}
          />
          {point.labelled && (
            <span
              className={cn(
                "bg-background absolute left-2 top-1 whitespace-nowrap px-1 py-0.5 text-[0.6875rem] leading-none sm:text-[0.75rem]",
                point.kind === "current"
                  ? "text-foreground font-medium"
                  : "text-muted-foreground",
                point.flipped && "left-auto right-2.5 top-0 -translate-y-1/2"
              )}
            >
              {point.city}
            </span>
          )}
        </span>
      ))}
    </div>
  )
}
