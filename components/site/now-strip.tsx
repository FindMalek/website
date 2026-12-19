import { ArrowRightIcon } from "lucide-react"

import type { Place } from "@/config/travel"
import { formatCoordinates } from "@/lib/travel"

import { Link } from "@/components/site/link"

export function NowStrip({ location }: { location: Place }) {
  const { city, country, latitude, longitude } = location

  return (
    <Link
      href="/travel"
      data-umami-event="now-click"
      className="border-glass-border bg-background/30 hover:border-signal/40 group/now inline-flex max-w-full items-center gap-x-3 gap-y-0.5 rounded-full border py-1.5 pl-3 pr-3 text-[0.8125rem] backdrop-blur-[2px] transition-colors"
    >
      <span className="text-faint-foreground flex items-center gap-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.06em]">
        <span aria-hidden className="relative flex size-1.5">
          <span className="bg-signal absolute inset-0 rounded-full opacity-60 motion-safe:animate-ping" />
          <span className="bg-signal relative size-1.5 rounded-full" />
        </span>
        Now in
      </span>
      <span className="text-foreground">
        {city}
        <span className="text-muted-foreground">, {country}</span>
      </span>
      <span className="text-faint-foreground hidden font-mono text-[0.6875rem] tabular-nums min-[380px]:inline">
        {formatCoordinates(latitude, longitude)}
      </span>
      <ArrowRightIcon
        aria-hidden
        className="text-faint-foreground group-hover/now:text-foreground size-3 transition-[color,transform] group-hover/now:translate-x-0.5 motion-reduce:transition-none"
      />
    </Link>
  )
}
