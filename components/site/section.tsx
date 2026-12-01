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
      <div className="mb-7 flex items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <p className="eyebrow" aria-hidden={title ? undefined : true}>
            {eyebrow}
          </p>
          {!title && <h2 className="sr-only">{eyebrow}</h2>}
          {title && (
            <h2 className="font-display text-[1.75rem] leading-none tracking-[-0.01em]">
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
