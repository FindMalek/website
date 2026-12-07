// The 10,000 fake songs lodesong's tests run against, rebuilt in the browser.
// Same seeded generator, seed and word list as `test/mock/library.ts` in the
// lodesong repo, including the random draws it spends on lyrics, so song N
// here has the same title, album and plays as song N there. The repo then
// renames two artists to test a messy import; that part is left out.

export interface Song {
  index: number
  title: string
  artist: string
  album: string
  duration: number
  plays: number
}

const TRACKS = 10_000
const SEED = 7
const WORDS = [
  "night",
  "glass",
  "river",
  "static",
  "orbit",
  "paper",
  "echo",
  "velvet",
  "signal",
  "harbor",
  "ember",
  "hollow",
  "neon",
  "quiet",
  "summer",
  "atlas",
  "violet",
  "winter",
  "motor",
  "silver",
  "garden",
  "fever",
  "ocean",
  "lantern",
  "cinder",
  "mirror",
  "north",
  "satellite",
]

function random(seed: number): () => number {
  let value = seed
  return () => {
    value = (value + 0x6d2b79f5) | 0
    let t = Math.imul(value ^ (value >>> 15), 1 | value)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function build(): Song[] {
  const next = random(SEED)
  const pick = () => WORDS[Math.floor(next() * WORDS.length)] as string
  const title = (words: number) =>
    Array.from({ length: words }, pick)
      .join(" ")
      .replace(/^./, (letter) => letter.toUpperCase())
  const skip = (draws: number) => {
    for (let i = 0; i < draws; i += 1) next()
  }

  const songs: Song[] = []
  for (let a = 0; songs.length < TRACKS; a += 1) {
    const artist = `${title(2)} ${a}`
    const albumTotal = 1 + Math.floor(next() * 6)
    for (let b = 0; b < albumTotal && songs.length < TRACKS; b += 1) {
      skip(1) // genre
      const album = title(1 + Math.floor(next() * 3))
      skip(2) // year, album plays
      const trackTotal = 6 + Math.floor(next() * 10)
      for (let t = 1; t <= trackTotal && songs.length < TRACKS; t += 1) {
        const name = title(1 + Math.floor(next() * 3))
        const duration = 120 + Math.floor(next() * 240)
        const plays = Math.floor(next() * 20)
        skip(1) // replay gain
        songs.push({
          index: songs.length,
          title: name,
          artist,
          album,
          duration,
          plays,
        })
        // Lyrics: 24 synced lines of 4 words, or 2 plain lines of 5.
        if (songs.length % 3 === 0) skip(24 * 4)
        else if (songs.length % 3 === 1) skip(2 * 5)
      }
    }
  }
  return songs
}

let cached: Song[] | null = null

export function getLibrary(): Song[] {
  cached ??= build()
  return cached
}

export function formatDuration(seconds: number) {
  const s = Math.max(0, Math.floor(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
}
