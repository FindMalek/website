import { cn } from "@/lib/utils"

import { sectionNumber } from "@/components/site/nav-sections"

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
  const number = id ? sectionNumber(id) : null
  const label = number ? (
    <>
      <span className="text-signal mr-2 font-mono tabular-nums">{number}</span>
      {eyebrow}
    </>
  ) : (
    eyebrow
  )

  return (
    <section id={id} className={cn("scroll-mt-20 py-12", className)}>
      <div className="mb-7 flex items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          {title ? (
            <p className="eyebrow">{label}</p>
          ) : (
            <h2 className="eyebrow">{label}</h2>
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
