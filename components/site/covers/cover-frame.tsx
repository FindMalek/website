import { DitherCanvas } from "@/components/site/covers/dither-canvas"
import type { FieldName } from "@/components/site/covers/fields"

// What every cover's focal piece does on hover.
export const LIFT =
  "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"

export function CoverFrame({
  label,
  field,
  children,
}: {
  label: string
  field: FieldName
  children: React.ReactNode
}) {
  return (
    <div className="@container bg-foreground/[0.035] relative isolate h-full w-full overflow-hidden">
      <DitherCanvas field={field} className="text-foreground/70" />
      {children}
      <p
        aria-hidden
        className="text-faint-foreground absolute left-[6cqw] top-[4.2cqw] font-mono text-[0.6875rem] leading-none tracking-tight"
      >
        {label}
      </p>
    </div>
  )
}
