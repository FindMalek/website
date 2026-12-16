export interface Place {
  city: string
  country: string
  latitude: number
  longitude: number
  timeZone: string
}

export interface TravelStop extends Place {
  // "2026-12-11", or "2026-12" when the day is unknown. Never shown before it
  // starts in its own time zone, but the repo is public: add a stop once
  // you're there, not before.
  from?: string
  to?: string
  note?: string
}

export const HOME: Place = {
  city: "Monastir",
  country: "Tunisia",
  latitude: 35.78,
  longitude: 10.83,
  timeZone: "Africa/Tunis",
}

export const TRAVEL_DESCRIPTION = `Where I'm working from lately. Home is ${HOME.city}, ${HOME.country}; these are the stops on the road since.`

// Oldest first. The last stop that has started is where I am now; give it a
// full `from` date so it shows on the day.
export const TRAVEL: TravelStop[] = [
  {
    city: "Chiang Mai",
    country: "Thailand",
    latitude: 18.79,
    longitude: 98.99,
    timeZone: "Asia/Bangkok",
    from: "2026-12",
  },
  {
    city: "Phuket",
    country: "Thailand",
    latitude: 7.88,
    longitude: 98.39,
    timeZone: "Asia/Bangkok",
    from: "2026-12-11",
  },
]
