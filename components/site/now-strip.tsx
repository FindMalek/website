import { CURRENT_LOCATION } from "@/config/site"

function coordinate(value: number, positive: string, negative: string) {
  return `${Math.abs(value).toFixed(2)}° ${value >= 0 ? positive : negative}`
}

export function NowStrip() {
  const { city, country, latitude, longitude } = CURRENT_LOCATION

  return (
    <p className="border-glass-border bg-background/30 inline-flex max-w-full items-center gap-x-3 gap-y-0.5 rounded-full border py-1.5 pl-3 pr-4 text-[0.8125rem] backdrop-blur-[2px]">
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
        {coordinate(latitude, "N", "S")} {coordinate(longitude, "E", "W")}
      </span>
    </p>
  )
}
