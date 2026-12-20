"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

import { Frame } from "../frame"

type Part = "pr" | "api" | "dashboard" | "storefront" | "web" | "neon" | "r2"
type Link = "pr-apps" | "api-neon" | "front-api" | "api-r2"

const STEPS: {
  title: string
  body: string
  parts: Part[]
  links: Link[]
  chip: string
}[] = [
  {
    title: "Push to the pull request",
    chip: "git push",
    body: "Every push to an open PR starts the whole thing. Nothing below needs a person to click anything.",
    parts: ["pr"],
    links: [],
  },
  {
    title: "Vercel builds the four apps",
    chip: "4 previews",
    body: "api, dashboard, storefront and web are four Vercel projects. An ignore script asks turbo what the commit touched and skips the apps it didn't (#608).",
    parts: ["pr", "api", "dashboard", "storefront", "web"],
    links: ["pr-apps"],
  },
  {
    title: "Neon branches the database",
    chip: "preview/<branch>",
    body: "Neon's Vercel integration makes a copy-on-write branch named preview/ plus the git branch, and hands its URL to that one deployment.",
    parts: ["neon"],
    links: [],
  },
  {
    title: "The api build migrates, then seeds",
    chip: "migrate deploy · seed",
    body: "prisma migrate deploy runs the PR's own migrations, then the seed adds the demo store. Seeders skip tables that already have rows, so the second push doesn't crash.",
    parts: ["api", "neon"],
    links: ["api-neon"],
  },
  {
    title: "The frontends find their api",
    chip: "related projects",
    body: "Each frontend lists the api as a related Vercel project, so it calls the api preview from the same branch, not production.",
    parts: ["api", "dashboard", "storefront", "web"],
    links: ["front-api"],
  },
  {
    title: "Uploads land under pr-290/",
    chip: "R2 · pr-290/",
    body: "One R2 bucket for every preview, but each PR writes under its own prefix. Production has no prefix at all.",
    parts: ["api", "r2"],
    links: ["api-r2"],
  },
  {
    title: "Closing the PR deletes it all",
    chip: "cleanup-preview.yml",
    body: "A workflow on pull_request closed deletes everything under pr-290/ in R2 and the preview/<branch> Neon branch.",
    parts: ["pr", "neon", "r2"],
    links: [],
  },
]

const LAST = STEPS.length - 1
const STEP_MS = 3400

// Isometric projection: x runs down-right, y runs down-left, z is up.
const U = 26
const COS = 0.866
const iso = (x: number, y: number, z = 0): [number, number] => [
  (x - y) * U * COS,
  ((x + y) * U) / 2 - z * U,
]
const pts = (list: [number, number, number][]) =>
  list.map(([x, y, z]) => iso(x, y, z).join(",")).join(" ")

interface BoxProps {
  x: number
  y: number
  w: number
  d: number
  h: number
  on: boolean
  gone?: boolean
}

function Box({ x, y, w, d, h, on, gone }: BoxProps) {
  const face = (mix: number) =>
    on
      ? `color-mix(in oklch, var(--signal) ${mix}%, var(--background))`
      : `color-mix(in oklch, var(--foreground) ${Math.round(mix / 2.4)}%, var(--background))`
  return (
    <g
      className="transition-opacity duration-500"
      style={{ opacity: gone ? 0.18 : 1 }}
      stroke="var(--glass-border)"
      strokeWidth={1}
    >
      <polygon
        className="transition-[fill] duration-500"
        style={{ fill: face(30) }}
        points={pts([
          [x, y + d, 0],
          [x + w, y + d, 0],
          [x + w, y + d, h],
          [x, y + d, h],
        ])}
      />
      <polygon
        className="transition-[fill] duration-500"
        style={{ fill: face(48) }}
        points={pts([
          [x + w, y, 0],
          [x + w, y + d, 0],
          [x + w, y + d, h],
          [x + w, y, h],
        ])}
      />
      <polygon
        className="transition-[fill] duration-500"
        style={{ fill: face(70) }}
        points={pts([
          [x, y, h],
          [x + w, y, h],
          [x + w, y + d, h],
          [x, y + d, h],
        ])}
      />
    </g>
  )
}

function Cylinder({
  cx,
  cy,
  r,
  h,
  on,
  gone,
}: {
  cx: number
  cy: number
  r: number
  h: number
  on: boolean
  gone?: boolean
}) {
  const [bx, by] = iso(cx, cy, 0)
  const [, ty] = iso(cx, cy, h)
  const rx = r * U * COS * 1.414
  const ry = rx / 2
  const fill = (mix: number) =>
    on
      ? `color-mix(in oklch, var(--signal) ${mix}%, var(--background))`
      : `color-mix(in oklch, var(--foreground) ${Math.round(mix / 2.4)}%, var(--background))`
  return (
    <g
      className="transition-opacity duration-500"
      style={{ opacity: gone ? 0.18 : 1 }}
      stroke="var(--glass-border)"
    >
      <path
        className="transition-[fill] duration-500"
        style={{ fill: fill(38) }}
        d={`M${bx - rx},${ty} L${bx - rx},${by} A${rx},${ry} 0 0 0 ${bx + rx},${by} L${bx + rx},${ty} Z`}
      />
      {[0.35, 0.68].map((t) => (
        <path
          key={t}
          fill="none"
          stroke="var(--background)"
          strokeOpacity={0.5}
          d={`M${bx - rx},${by - (by - ty) * t} A${rx},${ry} 0 0 0 ${bx + rx},${by - (by - ty) * t}`}
        />
      ))}
      <ellipse
        className="transition-[fill] duration-500"
        style={{ fill: fill(70) }}
        cx={bx}
        cy={ty}
        rx={rx}
        ry={ry}
      />
    </g>
  )
}

function Label({
  at,
  children,
  on,
}: {
  at: [number, number, number]
  children: string
  on: boolean
}) {
  const [x, y] = iso(...at)
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      className="font-mono text-[15px] transition-[fill] duration-500 sm:text-[11px]"
      style={{
        fill: on ? "var(--foreground)" : "var(--faint-foreground)",
      }}
    >
      {children}
    </text>
  )
}

// Ground-level path between two points on the plane.
function Flow({
  from,
  to,
  on,
  animate,
}: {
  from: [number, number]
  to: [number, number]
  on: boolean
  animate: boolean
}) {
  const [x1, y1] = iso(from[0], from[1], 0.02)
  const [x2, y2] = iso(to[0], to[1], 0.02)
  return (
    <motion.line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      strokeWidth={on ? 2 : 1}
      strokeDasharray="4 5"
      strokeLinecap="round"
      style={{
        stroke: on ? "var(--signal)" : "var(--glass-border)",
        transition: "stroke 0.4s",
      }}
      animate={
        on && animate ? { strokeDashoffset: [18, 0] } : { strokeDashoffset: 0 }
      }
      transition={
        on && animate
          ? { duration: 0.9, repeat: Infinity, ease: "linear" }
          : { duration: 0 }
      }
    />
  )
}

const APPS: { id: Part; y: number; h: number }[] = [
  { id: "api", y: 0.2, h: 2.1 },
  { id: "dashboard", y: 2.6, h: 1.4 },
  { id: "storefront", y: 5, h: 1.4 },
  { id: "web", y: 7.4, h: 1.4 },
]
const APP_X = 5
const APP_W = 1.5

// Plane corners plus some headroom, projected, give the viewBox.
const VIEW = (() => {
  const corners = [
    iso(-0.6, 0, 3),
    iso(13, -0.4, 3),
    iso(13, 10, 0),
    iso(-0.6, 10, 0),
  ]
  const xs = corners.map((c) => c[0])
  const ys = corners.map((c) => c[1])
  const minX = Math.min(...xs) - 10
  const minY = Math.min(...ys) - 6
  return `${minX} ${minY} ${Math.max(...xs) - minX + 10} ${Math.max(...ys) - minY + 18}`
})()

// The per-PR preview stack as a small isometric world. It steps through
// by itself while on screen; tap a step or use the arrow keys to stop on one.
export function PreviewStack() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [visible, setVisible] = useState(false)
  const [held, setHeld] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.4 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (paused || held || !visible || reduceMotion) return
    const timer = window.setTimeout(
      () => setActive((i) => (i + 1) % STEPS.length),
      STEP_MS
    )
    return () => window.clearTimeout(timer)
  }, [active, paused, held, visible, reduceMotion])

  const pick = (i: number, focus = false) => {
    setActive(i)
    setPaused(true)
    track("demo-dukkani-preview-step", { step: i + 1 })
    if (focus) tabs.current[i]?.focus()
  }

  const step = STEPS[active]
  const on = (p: Part) => step.parts.includes(p)
  const flowing = (l: Link) => step.links.includes(l)
  const closed = active === LAST
  const animate = !reduceMotion && visible

  return (
    <Frame
      caption="Tap a step to stop on it. It moves on by itself otherwise, and holds while you hover or focus it. PR #290 is where per-PR previews started; the numbers here are that PR."
      hint="Per-PR preview stack"
    >
      <div
        ref={ref}
        className="relative"
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        <div className="flex items-start justify-between gap-3 px-4 pt-4 sm:px-5">
          <p className="eyebrow pt-1">One PR, one world</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={active}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
              className="border-signal/40 bg-signal-soft text-signal-text shrink-0 rounded-full border px-2.5 py-1 font-mono text-[0.6875rem]"
            >
              {step.chip}
            </motion.span>
          </AnimatePresence>
        </div>

        <svg
          viewBox={VIEW}
          role="img"
          aria-label={`Diagram of a Dukkani pull request preview. Step ${active + 1} of ${STEPS.length}: ${step.title}.`}
          className="block h-auto w-full px-2"
        >
          {/* the ground plane */}
          <polygon
            points={pts([
              [-0.6, -0.4, 0],
              [13, -0.4, 0],
              [13, 10, 0],
              [-0.6, 10, 0],
            ])}
            style={{
              fill: "color-mix(in oklch, var(--foreground) 3%, transparent)",
              stroke: "var(--glass-border)",
            }}
          />

          {APPS.map((a) => (
            <Flow
              key={`pr-${a.id}`}
              from={[2.4, 4.6]}
              to={[APP_X, a.y + 0.75]}
              on={flowing("pr-apps")}
              animate={animate}
            />
          ))}
          {APPS.slice(1).map((a) => (
            <Flow
              key={`front-${a.id}`}
              from={[APP_X + APP_W + 0.1, a.y + 0.75]}
              to={[APP_X + APP_W + 0.1, 1]}
              on={flowing("front-api")}
              animate={animate}
            />
          ))}
          <Flow
            from={[APP_X + APP_W, 1]}
            to={[9.6, 1.4]}
            on={flowing("api-neon")}
            animate={animate}
          />
          <Flow
            from={[APP_X + APP_W, 1.4]}
            to={[9.5, 6.4]}
            on={flowing("api-r2")}
            animate={animate}
          />

          {/* the pull request */}
          <Box x={0} y={3} w={2.4} d={3.2} h={0.35} on={on("pr")} />
          <Label at={[1.2, 4.6, 0.35]} on={on("pr")}>
            {closed ? "#290 closed" : "PR #290"}
          </Label>

          {/* back to front so nearer blocks overlap farther ones */}
          {APPS.map((a) => (
            <g key={a.id}>
              <Box x={APP_X} y={a.y} w={APP_W} d={1.5} h={a.h} on={on(a.id)} />
            </g>
          ))}
          {APPS.map((a) => (
            <Label
              key={a.id}
              at={[APP_X + 0.75, a.y + 0.75, a.h + 0.45]}
              on={on(a.id)}
            >
              {a.id}
            </Label>
          ))}

          <Cylinder
            cx={10.4}
            cy={1.9}
            r={1.05}
            h={1.9}
            on={on("neon")}
            gone={closed}
          />
          <Label at={[10.4, 1.9, 2.75]} on={on("neon")}>
            {closed ? "branch deleted" : "neon preview/…"}
          </Label>

          <Box
            x={9.4}
            y={6}
            w={2.2}
            d={2.2}
            h={1.2}
            on={on("r2")}
            gone={closed}
          />
          <Label at={[10.5, 7.1, 1.75]} on={on("r2")}>
            {closed ? "prefix deleted" : "r2 pr-290/"}
          </Label>
        </svg>

        <div className="px-4 pb-4 sm:px-5 sm:pb-5">
          <div
            role="tablist"
            aria-label="Steps"
            className="flex gap-1"
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                event.preventDefault()
                const delta = event.key === "ArrowRight" ? 1 : -1
                pick((active + delta + STEPS.length) % STEPS.length, true)
              }
            }}
          >
            {STEPS.map((s, i) => (
              <button
                key={s.title}
                ref={(el) => {
                  tabs.current[i] = el
                }}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-label={`${i + 1}. ${s.title}`}
                tabIndex={i === active ? 0 : -1}
                onClick={() => pick(i)}
                className="group flex h-8 flex-1 items-center"
              >
                <span
                  className={cn(
                    "h-1 w-full rounded-full transition-colors duration-300",
                    i === active
                      ? "bg-signal"
                      : i < active
                        ? "bg-signal/35 group-hover:bg-signal/60"
                        : "bg-foreground/10 group-hover:bg-foreground/25"
                  )}
                />
              </button>
            ))}
          </div>
          <div role="tabpanel" className="mt-2 min-h-[7.5rem] sm:min-h-[6rem]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: reduceMotion ? 0 : 0.22 }}
              >
                <p className="text-signal font-mono text-[0.6875rem]">
                  {String(active + 1).padStart(2, "0")} /{" "}
                  {String(STEPS.length).padStart(2, "0")}
                </p>
                <p className="mt-1 font-medium">{step.title}</p>
                <p className="text-muted-foreground mt-1.5 text-[0.875rem] leading-relaxed">
                  {step.body}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </Frame>
  )
}
