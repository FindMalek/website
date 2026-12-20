import TravelPage from "@/app/travel/page"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"

import { TRAVEL, type TravelStop } from "@/config/travel"
import {
  formatTripLabel,
  getCurrentStop,
  getLiveTravel,
  getTravel,
  getVisibleStops,
  parseTravelStops,
} from "@/lib/travel"

import { NowStrip } from "@/components/site/now-strip"

// connection() needs a request scope that vitest doesn't have.
vi.mock("next/server", () => ({ connection: async () => {} }))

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

  it("never shows a future month listed before a started stop", () => {
    const stops = [
      stop("A", { from: "2027-05" }),
      stop("B", { from: "2027-03" }),
      stop("C", { from: "2027-03-01" }),
    ]

    expect(
      cities(getVisibleStops(stops, new Date("2027-03-05T12:00:00Z")))
    ).toEqual(["B", "C"])
  })

  it("keeps a month-only stop hidden until that month is over", () => {
    const stops = [stop("A", { from: "2027-02" })]

    expect(getVisibleStops(stops, new Date("2027-02-20T12:00:00Z"))).toEqual([])
    expect(
      cities(getVisibleStops(stops, new Date("2027-03-01T12:00:00Z")))
    ).toEqual(["A"])
  })

  it("goes home when a trip ends, not between stops of the same trip", () => {
    const stops = [
      stop("A", { from: "2027-01-05", to: "2027-01-10" }),
      stop("B", { from: "2027-01-12", to: "2027-01-20" }),
      stop("C", { from: "2027-03-01", to: "2027-03" }),
    ]
    const at = (date: string) =>
      getCurrentStop(stops, new Date(`${date}T12:00:00Z`))?.city

    expect(at("2027-01-11")).toBe("A")
    expect(at("2027-02-01")).toBe(undefined)
    expect(at("2027-03-31")).toBe("C")
    expect(at("2027-04-01")).toBe(undefined)
  })

  it("splits stops into trips and labels them", () => {
    const { trips } = getTravel(new Date("2027-03-05T12:00:00Z"), [
      stop("A", { country: "X", from: "2026-10-28", to: "2026-11-01" }),
      stop("B", { country: "X", from: "2026-11-01", to: "2026-11-02" }),
      stop("C", { country: "Y", from: "2027-02-27", to: "2027-03-01" }),
      stop("D", { country: "Z", from: "2027-03-02", to: "2027-03-09" }),
    ])

    expect(trips.map((trip) => cities(trip))).toEqual([
      ["A", "B"],
      ["C", "D"],
    ])
    expect(formatTripLabel(trips[0], false)).toBe("X · Oct – Nov 2026")
    expect(formatTripLabel(trips[1], true)).toBe("Y & Z · Since Feb 2027")
  })
})

describe("TRAVEL_STOPS", () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it("never sends a planned stop or its departure date to the page", async () => {
    vi.useFakeTimers({ now: new Date("2027-03-05T12:00:00Z") })
    vi.stubEnv(
      "TRAVEL_STOPS",
      JSON.stringify([
        stop("Started", { from: "2027-03-01", to: "2027-03-09" }),
        stop("Planned", { from: "2027-03-10", to: "2027-03-20" }),
      ])
    )

    const html = renderToStaticMarkup(await TravelPage())
    const props = JSON.stringify(getTravel())

    expect(html).toContain("Started")
    expect(html).toContain("Since 1 Mar 2027")
    for (const output of [html, props]) {
      expect(output).not.toContain("Planned")
      expect(output).not.toMatch(/2027-03-(09|10|20)|(9|10|20) Mar/)
    }
  })

  it("shows the departure date once the stop has ended", () => {
    const stops = [
      stop("A", { from: "2027-03-01", to: "2027-03-09" }),
      stop("B", { from: "2027-03-12" }),
    ]

    expect(getTravel(new Date("2027-03-09T12:00:00Z"), stops).current).toEqual(
      stop("A", { from: "2027-03-01" })
    )
    expect(
      getTravel(new Date("2027-03-10T12:00:00Z"), stops).stops[0]?.to
    ).toBe("2027-03-09")
  })

  it("falls back to config/travel.ts when the value is broken", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})

    expect(parseTravelStops("[{")).toBe(TRAVEL)
    expect(parseTravelStops(JSON.stringify([{ city: "Secret" }]))).toBe(TRAVEL)
    expect(
      parseTravelStops(JSON.stringify([stop("Secret", { from: "2027-02-30" })]))
    ).toBe(TRAVEL)
    expect(warn).toHaveBeenCalledTimes(3)
    expect(JSON.stringify(warn.mock.calls)).not.toContain("Secret")
  })

  // The header and /travel once disagreed: one was a cached copy of an earlier day.
  it.each([
    ["2027-01-11T12:00:00Z", "A"],
    ["2027-01-15T12:00:00Z", "B"],
    ["2027-02-01T12:00:00Z", "Monastir"],
    ["2027-03-05T12:00:00Z", "C"],
  ])(
    "puts the pill and the /travel Now row in one place on %s",
    async (date, city) => {
      vi.useFakeTimers({ now: new Date(date) })
      vi.stubEnv(
        "TRAVEL_STOPS",
        JSON.stringify([
          stop("A", { from: "2027-01-05", to: "2027-01-10" }),
          stop("B", { from: "2027-01-12", to: "2027-01-20" }),
          stop("C", { from: "2027-03-01", to: "2027-03-09" }),
          stop("D", { from: "2027-03-10" }),
        ])
      )

      const { location, stops, current } = await getLiveTravel()
      const pill = renderToStaticMarkup(NowStrip({ location }))
      const page = renderToStaticMarkup(await TravelPage())
      const nowRow = page.match(
        /font-medium">([^<]+)<\/span>(?:(?!<li).)*?>here now</
      )

      expect(pill).toMatch(new RegExp(`>${city}(<!-- -->)?,`))
      expect(nowRow?.[1]).toBe(city)
      if (current) expect(stops.at(-1)?.city).toBe(city)
    }
  )
})
