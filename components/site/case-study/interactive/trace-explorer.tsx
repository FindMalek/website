"use client"

import { useEffect, useId, useMemo, useRef, useState } from "react"
import { ChevronRightIcon, RotateCcwIcon } from "lucide-react"

import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

import { Frame } from "./frame"
import { useInViewOnce } from "./use-in-view-once"

interface Span {
  id: string
  name: string
  start: number
  duration: number
  kind: "pipeline" | "io" | "llm" | "eval" | "write"
  attrs: Record<string, string>
  children?: Span[]
}

const TOTAL = 1900

// One illustrative run of the interview pipeline, shaped like the real
// traces: one root per conversation, nested steps, an async eval at the end.
const ROOT: Span = {
  id: "run",
  name: "pipeline.run",
  start: 0,
  duration: 1900,
  kind: "pipeline",
  attrs: { trigger: "new message", outcome: "interview confirmed" },
  children: [
    {
      id: "load",
      name: "thread.load",
      start: 20,
      duration: 120,
      kind: "io",
      attrs: { messages: "14", source: "database" },
    },
    {
      id: "extract",
      name: "interview.extract",
      start: 150,
      duration: 1090,
      kind: "llm",
      attrs: { output: "typed schema", retries: "0" },
      children: [
        {
          id: "prompt",
          name: "prompt.render",
          start: 155,
          duration: 15,
          kind: "io",
          attrs: { template: "interview v2", variables: "6" },
        },
        {
          id: "model",
          name: "llm.call",
          start: 175,
          duration: 1040,
          kind: "llm",
          attrs: { "tokens in / out": "2.1k / 180", "finish reason": "stop" },
        },
        {
          id: "validate",
          name: "schema.validate",
          start: 1220,
          duration: 12,
          kind: "io",
          attrs: { result: "valid" },
        },
      ],
    },
    {
      id: "act",
      name: "actions.apply",
      start: 1250,
      duration: 280,
      kind: "write",
      attrs: { "feature flag": "on" },
      children: [
        {
          id: "interview",
          name: "interview.create",
          start: 1255,
          duration: 80,
          kind: "write",
          attrs: { created: "1 interview" },
        },
        {
          id: "calendar",
          name: "calendar.confirm",
          start: 1340,
          duration: 150,
          kind: "write",
          attrs: { slot: "Thu 10:00", status: "sent" },
        },
        {
          id: "notify",
          name: "notification.send",
          start: 1495,
          duration: 30,
          kind: "write",
          attrs: { channel: "email" },
        },
      ],
    },
    {
      id: "eval",
      name: "eval.score",
      start: 1540,
      duration: 350,
      kind: "eval",
      attrs: { mode: "async, sampled" },
      children: [
        {
          id: "judge",
          name: "judge.call",
          start: 1550,
          duration: 320,
          kind: "llm",
          attrs: { scorer: "extraction match", score: "1.0" },
        },
      ],
    },
  ],
}

const KIND_COLOR: Record<Span["kind"], string> = {
  pipeline: "bg-foreground/35",
  io: "bg-foreground/25",
  llm: "bg-signal",
  eval: "bg-signal/55",
  write: "bg-foreground/45",
}

interface Row {
  span: Span
  depth: number
  hasChildren: boolean
}

function flatten(span: Span, collapsed: Set<string>, depth = 0): Row[] {
  const rows: Row[] = [
    { span, depth, hasChildren: Boolean(span.children?.length) },
  ]
  if (span.children && !collapsed.has(span.id)) {
    for (const child of span.children)
      rows.push(...flatten(child, collapsed, depth + 1))
  }
  return rows
}

// The run as a tree: fold steps open or shut, step through with the arrow
// keys, or replay it and watch the spans start in order.
export function TraceExplorer() {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())
  const [selected, setSelected] = useState("model")
  const treeId = useId()
  const [clock, setClock] = useState(TOTAL)
  const raf = useRef(0)
  const rows = useMemo(() => flatten(ROOT, collapsed), [collapsed])
  const current = rows.find((row) => row.span.id === selected)?.span ?? ROOT

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const replay = () => {
    cancelAnimationFrame(raf.current)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setClock(TOTAL)
      return
    }
    const t0 = performance.now()
    const tick = (now: number) => {
      const t = Math.min(TOTAL, (now - t0) * 0.9)
      setClock(t)
      if (t < TOTAL) raf.current = requestAnimationFrame(tick)
    }
    setClock(0)
    raf.current = requestAnimationFrame(tick)
  }

  const viewRef = useInViewOnce<HTMLDivElement>(replay)

  const toggle = (id: string) => {
    setCollapsed((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    const index = rows.findIndex((row) => row.span.id === selected)
    const row = rows[index]
    if (event.key === "ArrowDown" && index < rows.length - 1) {
      event.preventDefault()
      setSelected(rows[index + 1].span.id)
    } else if (event.key === "ArrowUp" && index > 0) {
      event.preventDefault()
      setSelected(rows[index - 1].span.id)
    } else if (
      event.key === "ArrowLeft" &&
      row?.hasChildren &&
      !collapsed.has(row.span.id)
    ) {
      event.preventDefault()
      toggle(row.span.id)
    } else if (
      event.key === "ArrowRight" &&
      row?.hasChildren &&
      collapsed.has(row.span.id)
    ) {
      event.preventDefault()
      toggle(row.span.id)
    }
  }

  return (
    <Frame
      caption="Illustrative trace, shaped like the real ones: nested spans so one conversation reads as one tree, and a slow or wrong answer leads to the step that caused it."
      hint="Fold, select, replay"
    >
      <div ref={viewRef} className="grid sm:grid-cols-[1fr_210px]">
        <div className="min-w-0 p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="text-faint-foreground font-mono text-[0.625rem]">
              {Math.round(clock)} / {TOTAL} ms
            </span>
            <button
              type="button"
              onClick={() => {
                track("demo-trace-replay")
                replay()
              }}
              className="border-glass-border text-muted-foreground hover:text-foreground hover:border-signal/40 flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[0.6875rem] transition-colors"
            >
              <RotateCcwIcon className="size-3" /> Replay
            </button>
          </div>
          <div
            role="tree"
            aria-label="Trace spans"
            aria-activedescendant={`${treeId}-${selected}`}
            tabIndex={0}
            onKeyDown={onKeyDown}
            className="focus-visible:ring-signal/40 relative rounded-lg outline-none focus-visible:ring-2"
          >
            <span
              aria-hidden
              className="bg-signal/70 pointer-events-none absolute inset-y-0 z-10 w-px"
              style={{
                left: `calc(9.5rem + (100% - 9.5rem) * ${clock / TOTAL})`,
              }}
            />
            {rows.map(({ span, depth, hasChildren }) => {
              const started = clock >= span.start
              const progress = Math.max(
                0,
                Math.min(1, (clock - span.start) / span.duration)
              )
              const isSelected = span.id === selected
              return (
                <div
                  key={span.id}
                  id={`${treeId}-${span.id}`}
                  role="treeitem"
                  aria-selected={isSelected}
                  aria-expanded={
                    hasChildren ? !collapsed.has(span.id) : undefined
                  }
                  onPointerEnter={() => setSelected(span.id)}
                  onClick={() => setSelected(span.id)}
                  className={cn(
                    "grid cursor-default grid-cols-[9.5rem_1fr] items-center gap-2 rounded-md py-1 pr-1 transition-colors",
                    isSelected && "bg-foreground/[0.05]"
                  )}
                >
                  <span
                    className="flex min-w-0 items-center gap-1"
                    style={{ paddingLeft: depth * 12 }}
                  >
                    {hasChildren ? (
                      <button
                        type="button"
                        tabIndex={-1}
                        aria-label={
                          collapsed.has(span.id) ? "Expand" : "Collapse"
                        }
                        onClick={(event) => {
                          event.stopPropagation()
                          toggle(span.id)
                        }}
                        className="text-faint-foreground hover:text-foreground grid size-4 shrink-0 place-items-center"
                      >
                        <ChevronRightIcon
                          className={cn(
                            "size-3 transition-transform",
                            !collapsed.has(span.id) && "rotate-90"
                          )}
                        />
                      </button>
                    ) : (
                      <span className="size-4 shrink-0" />
                    )}
                    <span
                      className={cn(
                        "truncate font-mono text-[0.6875rem] transition-colors",
                        isSelected
                          ? "text-foreground"
                          : started
                            ? "text-muted-foreground"
                            : "text-faint-foreground"
                      )}
                    >
                      {span.name}
                    </span>
                  </span>
                  <span className="bg-foreground/[0.04] relative h-4 rounded">
                    <span
                      className={cn(
                        "absolute inset-y-0 rounded transition-opacity",
                        KIND_COLOR[span.kind],
                        isSelected ? "opacity-100" : "opacity-80"
                      )}
                      style={{
                        left: `${(span.start / TOTAL) * 100}%`,
                        width: `max(3px, ${((span.duration * progress) / TOTAL) * 100}%)`,
                        opacity: started ? undefined : 0,
                      }}
                    />
                  </span>
                </div>
              )
            })}
          </div>
          <p className="text-faint-foreground mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[0.625rem]">
            <span>
              <span className="bg-signal mr-1 inline-block size-2 rounded-sm" />
              model call
            </span>
            <span>
              <span className="bg-signal/55 mr-1 inline-block size-2 rounded-sm" />
              eval
            </span>
            <span>
              <span className="bg-foreground/45 mr-1 inline-block size-2 rounded-sm" />
              writes
            </span>
            <span>
              <span className="bg-foreground/25 mr-1 inline-block size-2 rounded-sm" />
              reads
            </span>
          </p>
        </div>
        <div className="border-glass-border border-t p-4 sm:border-l sm:border-t-0">
          <p className="font-mono text-[0.75rem]">{current.name}</p>
          <p className="font-display mt-1 text-[1.75rem] leading-none">
            {current.duration} ms
          </p>
          <p className="text-faint-foreground mt-1 font-mono text-[0.625rem]">
            starts at {current.start} ms ·{" "}
            {Math.round((current.duration / TOTAL) * 100)}% of the run
          </p>
          <dl className="mt-4 flex flex-col gap-2 text-[0.75rem]">
            {Object.entries(current.attrs).map(([key, value]) => (
              <div key={key}>
                <dt className="text-faint-foreground">{key}</dt>
                <dd className="text-foreground/85">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Frame>
  )
}
