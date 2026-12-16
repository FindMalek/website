"use client"

import { useMemo } from "react"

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

function landField(unproject: ReturnType<typeof fitView>["unproject"]) {
  const field: Field = {
    paint: ({ cols, rows, ink }) => {
      const half = (1 / cols) * 0.5
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const { lon, lat } = unproject((c + 0.5) / cols, (r + 0.5) / rows)
          const land = landAt(lon, lat)
          const i = r * cols + c
          ink[i] = land * 0.3
          if (land < 0.5) {
            // A faint 10° graticule over the sea, like a chart's grid.
            const a = unproject((c + 0.5) / cols - half, 0).lon
            const b = unproject((c + 0.5) / cols + half, 0).lon
            const onMeridian = Math.floor(a / 10) !== Math.floor(b / 10)
            const latA = unproject(0, (r + 0.5) / rows - 0.5 / rows).lat
            const latB = unproject(0, (r + 0.5) / rows + 0.5 / rows).lat
            const onParallel = Math.floor(latA / 10) !== Math.floor(latB / 10)
            if (onMeridian || onParallel) ink[i] = Math.max(ink[i], 0.14)
          }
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
  return `M ${a.x * 100} ${a.y * 100} Q ${cx * 100} ${cy * 100} ${b.x * 100} ${b.y * 100}`
}

type Placed = MapPoint & { x: number; y: number }

const RANK: Record<MapPoint["kind"], number> = { current: 0, home: 1, stop: 2 }
const FLIP_AT = 0.75

// Rough label bounds in frame units, sized for the narrowest (375px) frame.
function labelBox({ x, y, city }: Placed) {
  const width = (city.length + 1) * 0.019
  return x > FLIP_AT
    ? {
        left: x - 0.02 - width,
        right: x - 0.01,
        top: y - 0.04,
        bottom: y + 0.04,
      }
    : { left: x + 0.01, right: x + 0.02 + width, top: y, bottom: y + 0.08 }
}

// One marker per place, however often I went back. Labels go to the current
// stop, then home, then the latest stops, skipping any that would sit on top
// of one already placed.
function toMarkers(placed: Placed[]) {
  const byPlace = new Map<string, Placed>()
  for (const point of placed) {
    const key = `${point.latitude},${point.longitude}`
    const seen = byPlace.get(key)
    byPlace.set(
      key,
      seen && RANK[seen.kind] <= RANK[point.kind]
        ? seen
        : { ...point, city: seen?.city ?? point.city }
    )
  }
  const markers = [...byPlace.values()].map((point, order) => ({
    ...point,
    order,
    labelled: false,
  }))
  const byPriority = markers.toSorted(
    (a, b) => RANK[a.kind] - RANK[b.kind] || b.order - a.order
  )
  const placedLabels: ReturnType<typeof labelBox>[] = []
  for (const marker of byPriority) {
    const box = labelBox(marker)
    marker.labelled = !placedLabels.some(
      (other) =>
        box.left < other.right &&
        other.left < box.right &&
        box.top < other.bottom &&
        other.top < box.bottom
    )
    if (marker.labelled) placedLabels.push(box)
  }
  return markers
}

export function TravelMap({
  points,
  className,
}: {
  points: MapPoint[]
  className?: string
}) {
  const view = useMemo(() => fitView(points), [points])
  const field = useMemo(() => landField(view.unproject), [view])
  const placed = points.map((point) => ({
    ...point,
    ...view.project(point.longitude, point.latitude),
  }))
  const markers = toMarkers(placed)

  return (
    <div
      aria-hidden
      className={cn(
        "bg-foreground/[0.035] border-glass-border relative isolate aspect-[16/9] w-full overflow-hidden rounded-xl border",
        className
      )}
    >
      <DitherCanvas field={field} className="text-foreground/70" />
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="text-signal absolute inset-0 h-full w-full overflow-visible"
      >
        {placed.slice(1).map((point, i) => (
          <path
            // Legs repeat when a city is revisited.
            key={i}
            d={arc(placed[i], point)}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.25}
            strokeDasharray="3 4"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            opacity={point.kind === "current" ? 0.9 : 0.55}
          />
        ))}
      </svg>
      {markers.map((point) => (
        <span
          key={`${point.city} ${point.latitude} ${point.longitude}`}
          className="absolute"
          style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }}
        >
          <span
            className={cn(
              "absolute block -translate-x-1/2 -translate-y-1/2 rounded-full",
              point.kind === "home" &&
                "border-foreground bg-background size-2.5 border-[1.5px]",
              point.kind === "stop" && "bg-foreground size-1.5",
              point.kind === "current" && "bg-signal size-2"
            )}
          />
          {point.kind === "current" && (
            <span className="bg-signal absolute block size-2 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60 motion-safe:animate-ping" />
          )}
          {point.labelled && (
            <span
              className={cn(
                "bg-background/70 absolute left-2 top-1 whitespace-nowrap rounded-sm px-1 py-0.5 font-mono text-[0.625rem] leading-none tracking-tight sm:text-[0.6875rem]",
                point.kind === "current"
                  ? "text-foreground"
                  : "text-muted-foreground",
                point.x > FLIP_AT &&
                  "left-auto right-2.5 top-0 -translate-y-1/2"
              )}
            >
              {point.city}
              {point.kind === "home" && (
                <span className="text-faint-foreground max-sm:hidden">
                  {" "}
                  home
                </span>
              )}
            </span>
          )}
        </span>
      ))}
    </div>
  )
}
