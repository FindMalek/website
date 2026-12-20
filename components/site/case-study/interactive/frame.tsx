import { cn } from "@/lib/utils"

// The glow frame every interactive block sits in, with a caption row.
export function Frame({
  children,
  caption,
  hint,
  className,
}: {
  children: React.ReactNode
  caption?: React.ReactNode
  hint?: string
  className?: string
}) {
  return (
    <figure className={cn("not-prose my-10", className)}>
      <div className="relative overflow-hidden rounded-[22px] p-2.5 sm:p-3">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,var(--signal-soft),transparent_60%),linear-gradient(to_bottom,color-mix(in_oklch,var(--foreground)_6%,transparent),color-mix(in_oklch,var(--foreground)_2%,transparent))]"
        />
        <div className="ring-glass-border bg-background relative overflow-hidden rounded-[14px] ring-1">
          {children}
        </div>
      </div>
      {(caption || hint) && (
        <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-1 text-[0.8125rem]">
          {caption && <span className="text-muted-foreground">{caption}</span>}
          {hint && (
            <span className="text-faint-foreground font-mono text-[0.6875rem] uppercase tracking-wider">
              {hint}
            </span>
          )}
        </figcaption>
      )}
    </figure>
  )
}
