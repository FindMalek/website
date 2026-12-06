"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"

import { Frame } from "./frame"

interface Span {
  name: string
  start: number
  duration: number
  depth: number
  attrs: Record<string, string>
}

const TOTAL = 1900
const SPANS: Span[] = [
  {
    name: "pipeline.run",
    start: 0,
    duration: 1900,
    depth: 0,
    attrs: { trigger: "new message", outcome: "interview confirmed" },
  },
  {
    name: "thread.load",
    start: 20,
    duration: 120,
    depth: 1,
    attrs: { messages: "14", source: "database" },
  },
  {
    name: "llm.extract",
    start: 150,
    duration: 1080,
    depth: 1,
    attrs: {
      output: "typed schema",
      retries: "0",
      "tokens in/out": "2.1k / 180",
    },
  },
  {
    name: "schema.validate",
    start: 1235,
    duration: 10,
    depth: 2,
    attrs: { result: "valid" },
  },
  {
    name: "tasks.create",
    start: 1260,
    duration: 90,
    depth: 1,
    attrs: { created: "1 interview, 0 tasks" },
  },
  {
    name: "calendar.confirm",
    start: 1360,
    duration: 160,
    depth: 1,
    attrs: { slot: "Thu 10:00", status: "sent" },
  },
  {
    name: "eval.score",
    start: 1540,
    duration: 340,
    depth: 1,
    attrs: { scorer: "extraction match", score: "1.0", mode: "async, sampled" },
  },
]

// One pipeline run as a trace waterfall. Hover or tap a span to read it.
export function TraceExplorer() {
  const [active, setActive] = useState(2)
  const span = SPANS[active]

  return (
    <Frame
      caption="Illustrative trace. Every production run is traced like this, so a slow or wrong answer can be followed back to the exact step."
      hint="Hover a span"
    >
      <div className="grid gap-0 sm:grid-cols-[1fr_200px]">
        <div className="p-4 sm:p-5">
          <div className="text-faint-foreground mb-2 flex justify-between font-mono text-[0.625rem]">
            <span>0 ms</span>
            <span>{TOTAL} ms</span>
          </div>
          <ul className="flex flex-col gap-1.5">
            {SPANS.map((s, i) => (
              <li key={s.name}>
                <button
                  type="button"
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                  className="group grid w-full grid-cols-[7.5rem_1fr] items-center gap-2 text-left"
                >
                  <span
                    className={cn(
                      "truncate font-mono text-[0.6875rem] transition-colors",
                      i === active ? "text-foreground" : "text-muted-foreground"
                    )}
                    style={{ paddingLeft: s.depth * 8 }}
                  >
                    {s.name}
                  </span>
                  <span className="bg-foreground/[0.04] relative h-5 rounded">
                    <span
                      className={cn(
                        "absolute inset-y-0 rounded transition-colors",
                        i === active
                          ? "bg-signal"
                          : "bg-signal/35 group-hover:bg-signal/60"
                      )}
                      style={{
                        left: `${(s.start / TOTAL) * 100}%`,
                        width: `max(3px, ${(s.duration / TOTAL) * 100}%)`,
                      }}
                    />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="border-glass-border border-t p-4 sm:border-l sm:border-t-0">
          <p className="font-mono text-[0.75rem]">{span.name}</p>
          <p className="font-display mt-1 text-[1.75rem] leading-none">
            {span.duration} ms
          </p>
          <dl className="mt-4 flex flex-col gap-2 text-[0.75rem]">
            {Object.entries(span.attrs).map(([key, value]) => (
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
