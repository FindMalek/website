import { describe, expect, it } from "vitest"

import type { TravelStop } from "@/config/travel"
import { getCurrentStop, getVisibleStops } from "@/lib/travel"

const stop = (city: string, dates: Partial<TravelStop> = {}): TravelStop => ({
  city,
  country: "Somewhere",
  latitude: 0,
  longitude: 0,
  timeZone: "Asia/Bangkok",
  ...dates,
})

const cities = (stops: TravelStop[]) => stops.map((s) => s.city)

describe("travel stops", () => {
  it("never shows a stop before it starts, and picks the latest started one", () => {
    const stops = [
      stop("A"),
      stop("B", { from: "2026-12" }),
      stop("C", { from: "2026-12-11" }),
      stop("D"),
      stop("E", { from: "2026-12-20" }),
      stop("F", { from: "2027-01" }),
    ]
    const now = new Date("2026-12-16T12:00:00Z")

    expect(cities(getVisibleStops(stops, now))).toEqual(["A", "B", "C"])
    expect(getCurrentStop(stops, now)?.city).toBe("C")
  })

  it("starts a stop on its date in the stop's own time zone", () => {
    const stops = [
      stop("A", { from: "2026-12-01" }),
      stop("B", { from: "2026-12-11" }),
    ]

    // 16:30 UTC on the 10th is 23:30 in Bangkok, 17:30 is past midnight.
    expect(getCurrentStop(stops, new Date("2026-12-10T16:30:00Z"))?.city).toBe(
      "A"
    )
    expect(getCurrentStop(stops, new Date("2026-12-10T17:30:00Z"))?.city).toBe(
      "B"
    )
  })

  it("keeps a month-only stop hidden until that month is over", () => {
    const stops = [stop("A", { from: "2027-02" })]

    expect(getVisibleStops(stops, new Date("2027-02-20T12:00:00Z"))).toEqual([])
    expect(
      cities(getVisibleStops(stops, new Date("2027-03-01T12:00:00Z")))
    ).toEqual(["A"])
  })

  it("only goes home after the last planned stop ends", () => {
    const stops = [
      stop("A", { from: "2027-01-05", to: "2027-01-10" }),
      stop("B", { from: "2027-01-20", to: "2027-01" }),
    ]

    expect(getCurrentStop(stops, new Date("2027-01-15T12:00:00Z"))?.city).toBe(
      "A"
    )
    expect(getCurrentStop(stops, new Date("2027-01-31T12:00:00Z"))?.city).toBe(
      "B"
    )
    expect(getCurrentStop(stops, new Date("2027-02-01T12:00:00Z"))).toBe(
      undefined
    )
  })
})
