import Link from "next/link"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"

import { SELECTED_WORK } from "@/config/selected-work"
import { cn } from "@/lib/utils"

type SelectedWork = (typeof SELECTED_WORK)[number]

// Previous and next selected case studies, wrapping around; nothing for archive pages.
export function CaseNext({ href }: { href: string }) {
  const index = SELECTED_WORK.findIndex((work) => work.href === href)
  if (index === -1) return null
  const count = SELECTED_WORK.length
  const previous = SELECTED_WORK[(index - 1 + count) % count]
  const next = SELECTED_WORK[(index + 1) % count]

  return (
    <nav
      aria-label="More case studies"
      className="mt-20 grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
    >
      <CaseLink work={previous} direction="previous" />
      <CaseLink work={next} direction="next" />
    </nav>
  )
}

function CaseLink({
  work,
  direction,
}: {
  work: SelectedWork
  direction: "previous" | "next"
}) {
  const isNext = direction === "next"
  const Arrow = isNext ? ArrowRightIcon : ArrowLeftIcon

  return (
    <Link
      href={work.href}
      rel={isNext ? "next" : "prev"}
      data-umami-event={isNext ? "case-next" : "case-previous"}
      data-umami-event-to={work.title}
      className={cn(
        "border-glass-border hover:border-signal/40 group flex min-h-11 items-center gap-4 rounded-2xl border p-5 transition-colors",
        isNext
          ? "order-first justify-between sm:order-none"
          : "flex-row-reverse justify-end"
      )}
    >
      <div className="min-w-0">
        <p className="eyebrow">{isNext ? "Next case study" : "Previous"}</p>
        <p className="mt-2 font-medium">
          {work.title}
          {isNext && (
            <span className="text-faint-foreground font-normal">
              {" "}
              · {work.tagline}
            </span>
          )}
        </p>
      </div>
      <Arrow
        aria-hidden
        className={cn(
          "text-faint-foreground group-hover:text-signal size-5 shrink-0 transition-all",
          isNext ? "group-hover:translate-x-1" : "group-hover:-translate-x-1"
        )}
      />
    </Link>
  )
}
