import type { Metadata } from "next"

import { siteConfig } from "@/config/site"
import { HOME, TRAVEL_DESCRIPTION, type Place } from "@/config/travel"
import {
  formatCoordinates,
  formatStopDates,
  formatTripLabel,
  getTravel,
} from "@/lib/travel"
import { cn } from "@/lib/utils"

import { Reveal } from "@/components/site/reveal"
import {
  TravelMap,
  type MapPoint,
  type MapRoute,
} from "@/components/site/travel-map"

// A stop appears on its start date without a redeploy.
export const revalidate = 3600

export const metadata: Metadata = {
  title: "Travel",
  description: TRAVEL_DESCRIPTION,
  alternates: { canonical: `${siteConfig.url}/travel` },
  openGraph: {
    type: "website",
    url: `${siteConfig.url}/travel`,
    title: "Travel | Malek Gara-Hellal",
    description: TRAVEL_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    creator: "@foundmalek",
    title: "Travel | Malek Gara-Hellal",
    description: TRAVEL_DESCRIPTION,
  },
}

export default function TravelPage() {
  // oxlint-disable-next-line react/purity -- revalidated hourly, so "today" is per render on purpose
  const now = new Date()
  const { stops, trips, current } = getTravel(now)
  const points: MapPoint[] = [
    { ...pointOf(HOME), kind: current ? "home" : "current" },
    ...stops.map(
      (stop): MapPoint => ({
        ...pointOf(stop),
        kind: stop === current ? "current" : "stop",
      })
    ),
  ]
  // Each trip leaves from home, and comes back to it once it's over.
  const routes: MapRoute[] = trips.map((trip) => {
    const ongoing = !!current && trip.includes(current)
    const legs = ongoing ? [HOME, ...trip] : [HOME, ...trip, HOME]
    return { points: legs.map(pointOf), ongoing }
  })

  return (
    <div className="pb-10 pt-32">
      <Reveal>
        <p className="eyebrow">Travel</p>
        <h1 className="font-display mt-3 text-[2.75rem] leading-none tracking-[-0.015em]">
          On the road
        </h1>
        <p className="text-muted-foreground mt-5 max-w-[34rem] text-[1.0625rem] leading-relaxed">
          I work remotely, so for now the desk travels with me. Home is{" "}
          {HOME.city}; these are the places I&apos;ve worked from on trips away.
        </p>
      </Reveal>

      <Reveal delay={0.05} className="mt-10">
        <TravelMap points={points} routes={routes} />
      </Reveal>

      <Reveal delay={0.1} className="mt-8">
        <ol className="divide-glass-border border-glass-border divide-y border-y">
          <Row
            city={HOME.city}
            country={HOME.country}
            meta={current ? "Home base" : "Home, now"}
            coordinates={formatCoordinates(HOME.latitude, HOME.longitude)}
            home
            now={!current}
          />
          {trips.map((trip, t) => (
            // Trips have no id, and only ever get appended.
            <li key={t}>
              <p className="text-faint-foreground pb-2 pt-5 font-mono text-[0.6875rem] uppercase tracking-[0.06em]">
                {formatTripLabel(trip, !!current && trip.includes(current))}
              </p>
              <ol className="divide-glass-border border-glass-border divide-y border-t">
                {trip.map((stop, i) => {
                  const dates = formatStopDates(stop)
                  const isNow = stop === current
                  return (
                    <Row
                      // The same city can come up twice.
                      key={i}
                      city={stop.city}
                      country={stop.country}
                      meta={
                        isNow && dates && !stop.to ? `Since ${dates}` : dates
                      }
                      coordinates={formatCoordinates(
                        stop.latitude,
                        stop.longitude
                      )}
                      note={stop.note}
                      now={isNow}
                    />
                  )
                })}
              </ol>
            </li>
          ))}
        </ol>
      </Reveal>
    </div>
  )
}

const pointOf = ({ city, latitude, longitude }: Place) => ({
  city,
  latitude,
  longitude,
})

function Row({
  city,
  country,
  meta,
  coordinates,
  note,
  home,
  now,
}: {
  city: string
  country: string
  meta?: string
  coordinates: string
  note?: string
  home?: boolean
  now?: boolean
}) {
  return (
    <li className="grid grid-cols-[auto_1fr_auto] items-baseline gap-x-3 gap-y-1 py-3">
      <span aria-hidden className="relative flex size-2 translate-y-[-1px]">
        {now && (
          <span className="bg-signal absolute inset-0 rounded-full opacity-60 motion-safe:animate-ping" />
        )}
        <span
          className={cn(
            "relative size-2 rounded-full",
            now
              ? "bg-signal"
              : home
                ? "border-foreground border-[1.5px]"
                : "bg-foreground/60"
          )}
        />
      </span>
      <span className="min-w-0">
        <span className="text-foreground font-medium">{city}</span>
        <span className="text-muted-foreground">, {country}</span>
        {now && (
          <span className="text-signal-text bg-signal-soft ml-2 rounded-full px-1.5 py-0.5 align-[1px] font-mono text-[0.625rem] uppercase tracking-wider">
            Now
          </span>
        )}
      </span>
      <span className="text-faint-foreground text-right font-mono text-[0.6875rem] tabular-nums">
        {meta}
      </span>
      <span className="text-faint-foreground col-start-2 font-mono text-[0.6875rem] tabular-nums">
        {coordinates}
      </span>
      {note && (
        <span className="text-muted-foreground col-span-2 col-start-2 text-[0.9375rem] leading-relaxed">
          {note}
        </span>
      )}
    </li>
  )
}
