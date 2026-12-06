import { ArrowRightIcon } from "lucide-react"

import { SELECTED_WORK } from "@/config/selected-work"

import { Link } from "@/components/site/link"

// The next selected case study, wrapping around; nothing for archive pages.
export function CaseNext({ href }: { href: string }) {
  const index = SELECTED_WORK.findIndex((work) => work.href === href)
  if (index === -1) return null
  const next = SELECTED_WORK[(index + 1) % SELECTED_WORK.length]

  return (
    <Link
      href={next.href}
      data-umami-event="case-next"
      data-umami-event-to={next.title}
      className="border-glass-border hover:border-signal/40 group mt-20 flex items-center justify-between gap-6 rounded-2xl border p-5 transition-colors"
    >
      <div>
        <p className="eyebrow">Next case study</p>
        <p className="mt-2 font-medium">
          {next.title}{" "}
          <span className="text-faint-foreground font-normal">
            · {next.tagline}
          </span>
        </p>
      </div>
      <ArrowRightIcon className="text-faint-foreground group-hover:text-signal size-5 transition-all group-hover:translate-x-1" />
    </Link>
  )
}
