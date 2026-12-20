import { connection } from "next/server"
import { z } from "zod/v3"

import {
  HOME,
  TRAVEL,
  travelStopSchema,
  type Place,
  type TravelStop,
} from "@/config/travel"

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
]

// "YYYY-MM-DD" in the given zone: a stop starts when its own calendar says so.
function todayIn(timeZone: string, now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now)
  const part = (type: string) => parts.find((p) => p.type === type)?.value
  return `${part("year")}-${part("month")}-${part("day")}`
}

const isMonth = (date: string) => date.length === 7
const endOf = (date: string) => (isMonth(date) ? `${date}-31` : date)

// Never log the value: it holds the planned itinerary.
export function parseTravelStops(raw: string | undefined): TravelStop[] {
  if (!raw) return TRAVEL
  let json: unknown
  try {
    json = JSON.parse(raw)
  } catch {
    console.warn("TRAVEL_STOPS is not valid JSON, using config/travel.ts")
    return TRAVEL
  }
  const result = z.array(travelStopSchema).safeParse(json)
  if (result.success) return result.data
  const paths = result.error.issues.map((issue) => issue.path.join("."))
  console.warn(
    `TRAVEL_STOPS is invalid at ${paths.join(", ")}, using config/travel.ts`
  )
  return TRAVEL
}

// Parsed once per value, so a broken one warns once instead of on every render.
let parsed: { raw: string | undefined; stops: TravelStop[] } | undefined
export function getTravelStops() {
  const raw = process.env.TRAVEL_STOPS
  if (parsed && parsed.raw === raw) return parsed.stops
  parsed = { raw, stops: parseTravelStops(raw) }
  return parsed.stops
}

// A month-only date could mean any day in it, so it starts once the month ends.
function hasStarted({ from, timeZone }: TravelStop, now: Date) {
  if (!from) return false
  const today = todayIn(timeZone, now)
  return isMonth(from) ? `${from}-31` < today : from <= today
}

// Future stops never render; an undated or month-only stop waits for a later one.
export function getVisibleStops(stops: TravelStop[], now = new Date()) {
  const lastStarted = stops.findLastIndex((stop) => hasStarted(stop, now))
  return stops.slice(0, lastStarted + 1).filter((stop) => {
    if (!stop.from) return true
    // A month-only stop listed before a started one still can't leak its month.
    if (isMonth(stop.from)) return stop.from <= todayIn(stop.timeZone, now)
    return hasStarted(stop, now)
  })
}

// More than a week between two stops means I went home in between.
const TRIP_GAP_DAYS = 7

function dayNumber(date: string, endOfMonth = false) {
  const [year, month, day] = date.split("-").map(Number)
  const utc = day
    ? Date.UTC(year, month - 1, day)
    : Date.UTC(year, endOfMonth ? month : month - 1, endOfMonth ? 0 : 1)
  return utc / 86_400_000
}

function startsNewTrip(previous: TravelStop, next: TravelStop) {
  if (!previous.to || !next.from) return false
  return dayNumber(next.from) - dayNumber(previous.to, true) > TRIP_GAP_DAYS
}

// A night between two stops of the same trip doesn't send me home.
export function getCurrentStop(stops: TravelStop[], now = new Date()) {
  const visible = getVisibleStops(stops, now)
  const last = visible.at(-1)
  if (!last) return undefined
  const next = stops[stops.indexOf(last) + 1]
  const isTripOver = !next || startsNewTrip(last, next)
  const end = last.to && endOf(last.to)
  if (isTripOver && end && end < todayIn(last.timeZone, now)) {
    return undefined
  }
  return last
}

// A `to` still ahead gives away the departure date.
function withPublicDates(
  stop: TravelStop,
  isCurrent: boolean,
  now: Date
): TravelStop {
  const { to, ...rest } = stop
  if (!to) return rest
  const end = endOf(to)
  const today = todayIn(stop.timeZone, now)
  return end < today || (!isCurrent && end <= today) ? stop : rest
}

// Everything the site may show. Only this leaves the server, never the raw list.
export function getTravel(now = new Date(), stops = getTravelStops()) {
  const visible = getVisibleStops(stops, now)
  const current = getCurrentStop(stops, now)
  const shown = visible.map((stop) =>
    withPublicDates(stop, stop === current, now)
  )
  const trips: TravelStop[][] = []
  shown.forEach((stop, i) => {
    if (i === 0 || startsNewTrip(visible[i - 1], visible[i])) trips.push([])
    trips[trips.length - 1].push(stop)
  })
  return {
    stops: shown,
    trips,
    current: current && shown[visible.indexOf(current)],
  }
}

function placeOf({ city, country, latitude, longitude, timeZone }: Place) {
  return { city, country, latitude, longitude, timeZone }
}

export function getCurrentLocation(now = new Date()): Place {
  return placeOf(getTravel(now).current ?? HOME)
}

// Per request, never prerendered: the build has no TRAVEL_STOPS, and an ISR
// copy from an earlier day would disagree with a fresher page.
export async function getLiveTravel() {
  await connection()
  const travel = getTravel(new Date())
  return { ...travel, location: placeOf(travel.current ?? HOME) }
}

export function formatStopDates({ from, to }: TravelStop) {
  const format = (date: string) => {
    const [year, month, day] = date.split("-")
    const label = `${MONTHS[Number(month) - 1]} ${year}`
    return day ? `${Number(day)} ${label}` : label
  }
  if (!from) return undefined
  if (!to) return format(from)
  return `${format(from)} – ${format(to)}`
}

// "Turkey · Oct – Nov 2025", or "Thailand · Since Dec 2026" while I'm on it.
export function formatTripLabel(trip: TravelStop[], ongoing: boolean) {
  const countries = [...new Set(trip.map((stop) => stop.country))].join(" & ")
  const first = trip[0]?.from
  const last = trip.at(-1)?.to ?? trip.at(-1)?.from
  if (!first) return countries
  const [fromYear, fromMonth] = first.split("-").map(Number)
  const start = MONTHS[fromMonth - 1]
  if (ongoing || !last) return `${countries} · Since ${start} ${fromYear}`
  const [toYear, toMonth] = last.split("-").map(Number)
  const end = `${MONTHS[toMonth - 1]} ${toYear}`
  if (fromYear !== toYear) return `${countries} · ${start} ${fromYear} – ${end}`
  if (fromMonth !== toMonth) return `${countries} · ${start} – ${end}`
  return `${countries} · ${end}`
}

export function formatCoordinates(latitude: number, longitude: number) {
  const part = (value: number, positive: string, negative: string) =>
    `${Math.abs(value).toFixed(2)}° ${value >= 0 ? positive : negative}`
  return `${part(latitude, "N", "S")} ${part(longitude, "E", "W")}`
}
