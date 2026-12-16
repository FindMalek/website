import { HOME, TRAVEL, type Place, type TravelStop } from "@/config/travel"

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

// A full date has started on that day. A month-only one could mean any day
// in it, so it only counts as started once the month is over.
function hasStarted({ from, timeZone }: TravelStop, now: Date) {
  if (!from) return false
  const today = todayIn(timeZone, now)
  return isMonth(from) ? `${from}-31` < today : from <= today
}

// Future stops never render. A stop with no date, or only a month, shows once
// a stop listed after it has started, since the list is in travel order.
export function getVisibleStops(stops: TravelStop[], now = new Date()) {
  const lastStarted = stops.findLastIndex((stop) => hasStarted(stop, now))
  return stops.slice(0, lastStarted + 1).filter((stop) => {
    if (!stop.from || isMonth(stop.from)) return true
    return hasStarted(stop, now)
  })
}

// A finished `to` only sends me home when nothing else is planned after it,
// so a gap between two stops doesn't flip the site back to Monastir.
export function getCurrentStop(stops: TravelStop[], now = new Date()) {
  const visible = getVisibleStops(stops, now)
  const last = visible.at(-1)
  if (!last) return undefined
  const isLastPlanned = stops.at(-1) === last
  const end = last.to && (isMonth(last.to) ? `${last.to}-31` : last.to)
  if (isLastPlanned && end && end < todayIn(last.timeZone, now)) {
    return undefined
  }
  return last
}

export function getCurrentLocation(now = new Date()): Place {
  return getCurrentStop(TRAVEL, now) ?? HOME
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

export function formatCoordinates(latitude: number, longitude: number) {
  const part = (value: number, positive: string, negative: string) =>
    `${Math.abs(value).toFixed(2)}° ${value >= 0 ? positive : negative}`
  return `${part(latitude, "N", "S")} ${part(longitude, "E", "W")}`
}
