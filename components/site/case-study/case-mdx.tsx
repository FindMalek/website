import { POST_MDX_COMPONENTS } from "@/components/blog/mdx-components"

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
  items: { value: string; label: string }[]
}

export function Stats({ items }: StatsProps) {
  return (
    <div className="not-prose my-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-border)] sm:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="bg-background p-4">
          <p className="font-display text-[2rem] leading-none">{item.value}</p>
          <p className="text-muted-foreground mt-2 text-[0.8125rem] leading-snug">
            {item.label}
          </p>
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
  RoleTable,
  Decision,
  Stats,
  Callout,
}
