import { cn } from "@/lib/utils"

interface SectionProps {
  id?: string
  eyebrow: string
  title?: string
  aside?: React.ReactNode
  children: React.ReactNode
  className?: string
}

export function Section({
  id,
  eyebrow,
  title,
  aside,
  children,
  className,
}: SectionProps) {
  return (
    <section id={id} className={cn("scroll-mt-20 py-14", className)}>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          {title ? (
            <p className="text-muted-foreground text-[0.875rem]">{eyebrow}</p>
          ) : (
            <h2 className="text-foreground text-[1.125rem] font-semibold tracking-[-0.01em]">
              {eyebrow}
            </h2>
          )}
          {title && (
            <h2 className="font-display text-[1.5rem] leading-tight">
              {title}
            </h2>
          )}
        </div>
        {aside}
      </div>
      {children}
    </section>
  )
}
