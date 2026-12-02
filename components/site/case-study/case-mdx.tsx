import { POST_MDX_COMPONENTS } from "@/components/blog/mdx-components"
import { CaseVideo } from "@/components/site/case-study/interactive/case-video"
import { CheckoutSimulator } from "@/components/site/case-study/interactive/ceraghit/checkout-simulator"
import { OrderJourney } from "@/components/site/case-study/interactive/ceraghit/order-journey"
import { Compare } from "@/components/site/case-study/interactive/compare"
import { EvalPlayground } from "@/components/site/case-study/interactive/eval-playground"
import { Gallery } from "@/components/site/case-study/interactive/gallery"
import { GuessTerminal } from "@/components/site/case-study/interactive/guess-terminal"
import { GateLab } from "@/components/site/case-study/interactive/guesswork/gate-lab"
import { ProviderSwitch } from "@/components/site/case-study/interactive/guesswork/provider-switch"
import { LiveEmbed } from "@/components/site/case-study/interactive/live-embed"
import { LocationRace } from "@/components/site/case-study/interactive/location-race"
import { ShotSwitch } from "@/components/site/case-study/interactive/shot-switch"
import { TraceExplorer } from "@/components/site/case-study/interactive/trace-explorer"
import { CERAGHIT_BLOCKS } from "@/components/site/case-study/registry/ceraghit"
import { DUKKANI_BLOCKS } from "@/components/site/case-study/registry/dukkani"
import { HOMELAB_BLOCKS } from "@/components/site/case-study/registry/homelab"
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

// One decision as a card. Put several inside <Decisions> to get Tooba-style
// pairs; a lone one spans the column.
export function Decision({
  n,
  title,
  context,
  considered,
  chose,
  tradeoff,
}: DecisionProps) {
  return (
    <div className="not-prose border-glass-border hover:border-signal/40 bg-background/40 group flex h-full flex-col rounded-2xl border p-5 transition-colors [:not([data-decisions])>&]:my-6">
      <span className="text-signal font-mono text-[0.75rem]">
        {String(n).padStart(2, "0")}
      </span>
      <h3 className="mt-3 font-medium leading-snug">{title}</h3>
      {context && (
        <p className="text-muted-foreground mt-1.5 text-[0.875rem] leading-relaxed">
          {context}
        </p>
      )}
      <dl className="border-glass-border mt-4 flex flex-col gap-3 border-t pt-4">
        {[
          { label: "Considered", value: considered },
          { label: "Chose", value: chose },
          { label: "Trade-off", value: tradeoff },
        ].map((item) => (
          <div key={item.label}>
            <dt className="text-faint-foreground text-[0.75rem]">
              {item.label}
            </dt>
            <dd className="text-foreground/90 mt-0.5 text-[0.875rem] leading-relaxed">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export function Decisions({ children }: { children: React.ReactNode }) {
  return (
    <div data-decisions className="not-prose my-8 grid gap-3 sm:grid-cols-2">
      {children}
    </div>
  )
}

interface StatsProps {
  items: { value: string; label: string; detail?: string }[]
}

// Impact numbers as cards of equal height. The detail slides up inside the
// card on hover or focus, so nothing around it moves.
export function Stats({ items }: StatsProps) {
  // Two per row: labels stay readable in the 640px column.
  const columns = items.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"
  return (
    <div className={`not-prose my-8 grid grid-cols-2 gap-2 ${columns}`}>
      {items.map((item) => (
        <div
          key={item.label}
          tabIndex={item.detail ? 0 : undefined}
          className="border-glass-border hover:border-signal/40 focus-visible:border-signal/60 group relative flex min-h-[8.5rem] flex-col justify-between overflow-hidden rounded-2xl border p-4 outline-none transition-colors"
        >
          <p className="font-display group-hover:text-signal text-[2.25rem] leading-none transition-colors">
            {item.value}
          </p>
          <p
            className={
              item.detail
                ? "text-muted-foreground mt-3 text-[0.8125rem] leading-snug transition-opacity duration-300 group-hover:opacity-0 group-focus:opacity-0"
                : "text-muted-foreground mt-3 text-[0.8125rem] leading-snug"
            }
          >
            {item.label}
          </p>
          {item.detail && (
            <p className="bg-background text-foreground/85 absolute inset-x-0 bottom-0 translate-y-full p-4 pt-2 text-[0.75rem] leading-snug transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-focus:translate-y-0">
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
  ...CERAGHIT_BLOCKS,
  ...DUKKANI_BLOCKS,
  ...HOMELAB_BLOCKS,
  Compare,
  CaseVideo,
  GateLab,
  ProviderSwitch,
  CheckoutSimulator,
  OrderJourney,
  ShotSwitch,
  Gallery,
  GuessTerminal,
  EvalPlayground,
  TraceExplorer,
  LocationRace,
  LiveEmbed,
  RoleTable,
  Decision,
  Decisions,
  Stats,
  Callout,
}
