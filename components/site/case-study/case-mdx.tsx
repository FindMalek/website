import { POST_MDX_COMPONENTS } from "@/components/blog/mdx-components"
import { Compare } from "@/components/site/case-study/interactive/compare"
import { EvalPlayground } from "@/components/site/case-study/interactive/eval-playground"
import { Gallery } from "@/components/site/case-study/interactive/gallery"
import { GuessTerminal } from "@/components/site/case-study/interactive/guess-terminal"
import { LiveEmbed } from "@/components/site/case-study/interactive/live-embed"
import { LocationRace } from "@/components/site/case-study/interactive/location-race"
import { ShotSwitch } from "@/components/site/case-study/interactive/shot-switch"
import { TraceExplorer } from "@/components/site/case-study/interactive/trace-explorer"
import { DUKKANI_BLOCKS } from "@/components/site/case-study/registry/dukkani"
import { LODESONG_BLOCKS } from "@/components/site/case-study/registry/lodesong"

// Building blocks the case-study MDX can use. They render inside
// .blog-prose, so each one opts out of prose styling with not-prose.

interface RoleTableProps {
  owned: string
  decided?: string
  workedWith?: string
}

export function RoleTable({ owned, decided, workedWith }: RoleTableProps) {
  const rows = [
    { label: "Owned", value: owned },
    { label: "Decided", value: decided },
    { label: "Worked with", value: workedWith },
  ].filter((row): row is { label: string; value: string } => Boolean(row.value))

  return (
    <div className="not-prose border-glass-border my-8 overflow-hidden rounded-2xl border">
      {rows.map((row) => (
        <div
          key={row.label}
          className="border-glass-border grid grid-cols-[7.5rem_1fr] gap-4 border-b px-4 py-3.5 last:border-b-0"
        >
          <span className="eyebrow pt-0.5">{row.label}</span>
          <span className="text-foreground/90 text-[0.9375rem] leading-relaxed">
            {row.value}
          </span>
        </div>
      ))}
    </div>
  )
}

interface DecisionProps {
  n: number
  title: string
  context?: string
  considered: string
  chose: string
  tradeoff: string
}

export function Decision({
  n,
  title,
  context,
  considered,
  chose,
  tradeoff,
}: DecisionProps) {
  return (
    <div className="not-prose border-glass-border my-6 rounded-2xl border p-5">
      <div className="flex items-baseline gap-3">
        <span className="text-signal font-mono text-[0.75rem]">
          {String(n).padStart(2, "0")}
        </span>
        <h3 className="font-medium">{title}</h3>
      </div>
      {context && (
        <p className="text-muted-foreground mt-2 text-[0.9375rem] leading-relaxed">
          {context}
        </p>
      )}
      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Considered", value: considered },
          { label: "Chose", value: chose },
          { label: "Trade-off", value: tradeoff },
        ].map((item) => (
          <div key={item.label}>
            <dt className="eyebrow">{item.label}</dt>
            <dd className="text-foreground/85 mt-1.5 text-[0.875rem] leading-relaxed">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

interface StatsProps {
  items: { value: string; label: string; detail?: string }[]
}

export function Stats({ items }: StatsProps) {
  return (
    <div className="not-prose my-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-border)] sm:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          tabIndex={item.detail ? 0 : undefined}
          className="bg-background group relative p-4 outline-none transition-colors hover:bg-[var(--signal-soft)] focus-visible:bg-[var(--signal-soft)]"
        >
          <p className="font-display group-hover:text-signal text-[2rem] leading-none transition-colors">
            {item.value}
          </p>
          <p className="text-muted-foreground mt-2 text-[0.8125rem] leading-snug">
            {item.label}
          </p>
          {item.detail && (
            <p className="text-foreground/80 mt-2 max-h-0 overflow-hidden text-[0.75rem] leading-snug opacity-0 transition-all duration-300 group-hover:max-h-24 group-hover:opacity-100 group-focus-visible:max-h-24 group-focus-visible:opacity-100">
              {item.detail}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}

export function Callout({ children }: { children: React.ReactNode }) {
  return (
    <div className="not-prose border-signal/40 bg-signal-soft my-8 rounded-2xl border px-5 py-4 text-[0.9375rem] leading-relaxed">
      {children}
    </div>
  )
}

export const CASE_MDX_COMPONENTS = {
  ...POST_MDX_COMPONENTS,
  ...LODESONG_BLOCKS,
  ...DUKKANI_BLOCKS,
  Compare,
  ShotSwitch,
  Gallery,
  GuessTerminal,
  EvalPlayground,
  TraceExplorer,
  LocationRace,
  LiveEmbed,
  RoleTable,
  Decision,
  Stats,
  Callout,
}
