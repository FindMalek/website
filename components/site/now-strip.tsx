import { ArrowRightIcon } from "lucide-react"

import type { Place } from "@/config/travel"

import { Link } from "@/components/site/link"

export function NowStrip({ location }: { location: Place }) {
  const { city, country } = location

  return (
    <Link
      href="/travel"
      data-umami-event="now-click"
      className="text-muted-foreground hover:text-foreground group/now inline-flex max-w-full items-center gap-1.5 text-[0.875rem] transition-colors"
    >
      <span aria-hidden className="bg-signal size-1.5 rounded-full" />
      Now in
      <span className="text-foreground decoration-current/30 underline decoration-1 underline-offset-4">
        {city}, {country}
      </span>
      <ArrowRightIcon
        aria-hidden
        className="size-3.5 transition-transform group-hover/now:translate-x-0.5 motion-reduce:transition-none"
      />
    </Link>
  )
}
