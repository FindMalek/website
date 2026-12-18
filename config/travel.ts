import { z } from "zod/v3"

function isTimeZone(timeZone: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone })
    return true
  } catch {
    return false
  }
}

function isCalendarDate(date: string) {
  const [year, month, day = 1] = date.split("-").map(Number)
  const parsed = new Date(Date.UTC(year, month - 1, day))
  return parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day
}

const travelDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}(-\d{2})?$/)
  .refine(isCalendarDate, "Not a real date")

export const placeSchema = z.object({
  city: z.string().min(1),
  country: z.string().min(1),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  timeZone: z.string().refine(isTimeZone, "Unknown IANA time zone"),
})

export type Place = z.infer<typeof placeSchema>

// The repo is public: planned stops go in TRAVEL_STOPS, never here.
export const travelStopSchema = placeSchema.extend({
  from: travelDateSchema.optional(),
  to: travelDateSchema.optional(),
  note: z.string().optional(),
})

export type TravelStop = z.infer<typeof travelStopSchema>

export const HOME: Place = {
  city: "Monastir",
  country: "Tunisia",
  latitude: 35.78,
  longitude: 10.83,
  timeZone: "Africa/Tunis",
}

export const TRAVEL_DESCRIPTION = `Where I'm working from lately. Home is ${HOME.city}, ${HOME.country}; these are the stops on the road since.`

// Oldest first; more than a week between two stops starts a new trip from home.
export const TRAVEL: TravelStop[] = [
  {
    city: "Istanbul",
    country: "Turkey",
    latitude: 41.01,
    longitude: 28.98,
    timeZone: "Europe/Istanbul",
    from: "2025-02-23",
    to: "2025-02-28",
  },
  {
    city: "Kayseri",
    country: "Turkey",
    latitude: 38.73,
    longitude: 35.49,
    timeZone: "Europe/Istanbul",
    from: "2025-10-28",
    to: "2025-10-29",
  },
  {
    city: "Göreme (Cappadocia)",
    country: "Turkey",
    latitude: 38.64,
    longitude: 34.83,
    timeZone: "Europe/Istanbul",
    from: "2025-10-29",
    to: "2025-11-01",
  },
  {
    city: "Istanbul",
    country: "Turkey",
    latitude: 41.01,
    longitude: 28.98,
    timeZone: "Europe/Istanbul",
    from: "2025-11-01",
    to: "2025-11-02",
  },
  {
    city: "Istanbul",
    country: "Turkey",
    latitude: 41.01,
    longitude: 28.98,
    timeZone: "Europe/Istanbul",
    from: "2026-01-30",
    to: "2026-02-07",
  },
  {
    city: "Bangkok",
    country: "Thailand",
    latitude: 13.75,
    longitude: 100.5,
    timeZone: "Asia/Bangkok",
    from: "2026-12-04",
    to: "2026-12-06",
  },
  {
    city: "Chiang Mai",
    country: "Thailand",
    latitude: 18.79,
    longitude: 98.98,
    timeZone: "Asia/Bangkok",
    from: "2026-12-07",
    to: "2026-12-11",
  },
  {
    city: "Phuket",
    country: "Thailand",
    latitude: 7.88,
    longitude: 98.39,
    timeZone: "Asia/Bangkok",
    from: "2026-12-11",
    to: "2026-12-15",
  },
  {
    city: "Ao Nang (Krabi)",
    country: "Thailand",
    latitude: 8.03,
    longitude: 98.82,
    timeZone: "Asia/Bangkok",
    from: "2026-12-15",
  },
]
