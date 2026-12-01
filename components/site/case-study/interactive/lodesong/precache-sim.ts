// lodesong's precache rules as a tiny simulation. The rules and numbers are
// the real ones (`player.ts`: PRECACHE_AHEAD = 3, SAFE_AHEAD_SECONDS = 30;
// `sw.ts`: one download at a time, paused and cancelled while the playing
// song is buffering). The speeds are made up so it fits on screen.

/** Song seconds that pass per real second. */
export const SPEED = 70
/** Seconds of audio that arrive per second played, while online. */
const STREAM_RATE = 1.25
/** A whole song downloads this many times faster than it plays. */
const DOWNLOAD_RATE = 7
export const AHEAD = 3
export const SAFE_AHEAD = 30
export const STALL_MS = 2500

export interface SimState {
  durations: number[]
  current: number
  position: number
  buffered: number
  online: boolean
  stallLeft: number
  waiting: boolean
  gate: boolean
  saved: boolean[]
  downloading: number | null
  progress: number
  playing: boolean
  done: boolean
}

export function createSim(durations: number[]): SimState {
  return {
    durations,
    current: 0,
    position: 0,
    buffered: 0,
    online: true,
    stallLeft: 0,
    waiting: false,
    gate: false,
    saved: durations.map(() => false),
    downloading: null,
    progress: 0,
    playing: false,
    done: false,
  }
}

/** The next songs the service worker is asked for: up to 3, not yet saved. */
export function wanted(sim: SimState): number[] {
  const ids: number[] = []
  for (
    let i = sim.current + 1;
    i < sim.durations.length && i <= sim.current + AHEAD;
    i += 1
  )
    if (!sim.saved[i]) ids.push(i)
  return ids
}

export function playAt(sim: SimState, index: number): SimState {
  const duration = sim.durations[index] ?? 0
  return {
    ...sim,
    current: index,
    position: 0,
    buffered: sim.saved[index] ? duration : 0,
    waiting: false,
    gate: false,
    // The page now wants a different set: whatever was downloading stops.
    downloading: null,
    progress: 0,
    playing: true,
    done: false,
  }
}

export function step(previous: SimState, realMs: number): SimState {
  if (!previous.playing) return previous
  const sim = { ...previous, saved: [...previous.saved] }
  const dt = (realMs / 1000) * SPEED
  const duration = sim.durations[sim.current] ?? 0

  sim.stallLeft = Math.max(0, sim.stallLeft - realMs)
  if (sim.saved[sim.current]) sim.buffered = duration
  else if (sim.online && sim.stallLeft === 0)
    sim.buffered = Math.min(duration, sim.buffered + dt * STREAM_RATE)

  sim.position = Math.min(sim.position + dt, sim.buffered)
  sim.waiting = sim.position >= sim.buffered && sim.buffered < duration

  const ahead = sim.buffered - sim.position
  if (!sim.gate && ahead >= Math.min(SAFE_AHEAD, duration - sim.position))
    sim.gate = true

  const next = wanted(sim)
  const allowed = sim.gate && sim.online && !sim.waiting
  if (
    sim.downloading !== null &&
    (!allowed || !next.includes(sim.downloading))
  ) {
    // Cancelled: it goes back to the front of the line and starts over.
    sim.downloading = null
    sim.progress = 0
  }
  if (allowed && next.length) {
    if (sim.downloading === null) {
      sim.downloading = next[0] as number
      sim.progress = 0
    }
    const size = sim.durations[sim.downloading] ?? 1
    sim.progress += (dt * DOWNLOAD_RATE) / size
    if (sim.progress >= 1) {
      sim.saved[sim.downloading] = true
      sim.downloading = null
      sim.progress = 0
    }
  }

  if (sim.position >= duration) {
    if (sim.current + 1 >= sim.durations.length)
      return { ...sim, playing: false, done: true }
    return { ...playAt(sim, sim.current + 1), online: sim.online }
  }
  return sim
}
