import type { Metadata } from "next"

import { siteConfig } from "@/config/site"
import { HOME, TRAVEL_DESCRIPTION, type Place } from "@/config/travel"
import {
  formatCoordinates,
  formatStopDates,
  formatTripLabel,
  getLiveTravel,
} from "@/lib/travel"
import { cn } from "@/lib/utils"

import { Reveal } from "@/components/site/reveal"
import {
  TravelMap,
  type MapPoint,
  type MapRoute,
} from "@/components/site/travel-map"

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

export default async function TravelPage() {
  const { stops, trips, current } = await getLiveTravel()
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
            meta={current ? "Home base" : "Home"}
            coordinates={formatCoordinates(HOME.latitude, HOME.longitude)}
            home
            now={!current}
          />
        </ol>
        <ol className="mt-10 space-y-10">
          {trips.map((trip, t) => {
            const [place, when] = formatTripLabel(
              trip,
              !!current && trip.includes(current)
            ).split(" · ")
            // One country: the heading already names it.
            const mixed = new Set(trip.map((stop) => stop.country)).size > 1
            return (
              // Trips have no id, and only ever get appended.
              <li key={t}>
                <h2 className="flex items-baseline justify-between gap-4 pb-3">
                  <span className="text-foreground text-[1.0625rem] font-semibold tracking-[-0.01em]">
                    {place}
                  </span>
                  {when && (
                    <span className="text-muted-foreground text-[0.8125rem] tabular-nums">
                      {when}
                    </span>
                  )}
                </h2>
                <ol className="divide-glass-border border-glass-border divide-y border-y">
                  {trip.map((stop, i) => {
                    const dates = formatStopDates(stop)
                    const isNow = stop === current
                    return (
                      <Row
                        // The same city can come up twice.
                        key={i}
                        city={stop.city}
                        country={mixed ? stop.country : undefined}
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
            )
          })}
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
  country?: string
  meta?: string
  coordinates: string
  note?: string
  home?: boolean
  now?: boolean
}) {
  return (
    <li className="grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-0.5 py-3.5 sm:grid-cols-[auto_1fr_auto]">
      <span
        aria-hidden
        className={cn(
          "size-1.5 translate-y-[-2px] rounded-full",
          now
            ? "bg-signal"
            : home
              ? "border-foreground/60 border"
              : "bg-foreground/35"
        )}
      />
      <span className="min-w-0">
        <span className="text-foreground font-medium">{city}</span>
        {country && <span className="text-muted-foreground">, {country}</span>}
        {now && (
          <span className="text-signal-text ml-2 text-[0.8125rem]">
            here now
          </span>
        )}
      </span>
      <span className="text-muted-foreground col-start-2 text-[0.8125rem] tabular-nums sm:col-start-3 sm:text-right">
        {meta}
      </span>
      <span className="text-faint-foreground col-start-2 text-[0.75rem] tabular-nums">
        {coordinates}
      </span>
      {note && (
        <span className="text-muted-foreground col-start-2 mt-1 text-[0.9375rem] leading-relaxed sm:col-end-4">
          {note}
        </span>
      )}
    </li>
  )
}
