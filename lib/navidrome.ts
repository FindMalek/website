import { createHash, randomBytes } from "node:crypto"

const TIMEOUT_MS = 5000

export interface NowPlayingTrack {
  title: string
  artist: string
  coverArt: string | null
  isLive: boolean
  kind: "track" | "album"
  playedAt: string | null
}

interface SubsonicEntry {
  title: string
  artist: string
  coverArt?: string
  username: string
}

// Read at call time so the image runs without them and picks them up later.
function getConfig() {
  const url = process.env.NAVIDROME_URL
  const user = process.env.NAVIDROME_USER
  const password = process.env.NAVIDROME_PASSWORD
  if (!url || !user || !password) return null
  return { url: url.replace(/\/$/, ""), user, password }
}

// Credentials go in a form body (OpenSubsonic formPost) so they never land in a URL, span or log.
function navidromeFetch(endpoint: string, params: Record<string, string>) {
  const config = getConfig()
  if (!config) return null

  const salt = randomBytes(8).toString("hex")
  const body = new URLSearchParams({
    u: config.user,
    t: createHash("md5")
      .update(config.password + salt)
      .digest("hex"),
    s: salt,
    v: "1.16.1",
    c: "findmalek",
    f: "json",
    ...params,
  })

  return fetch(`${config.url}/rest/${endpoint}`, {
    method: "POST",
    body,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
}

async function subsonic<T>(
  endpoint: string,
  params: Record<string, string>
): Promise<T | null> {
  const request = navidromeFetch(endpoint, params)
  if (!request) return null

  try {
    const response = await request
    if (!response.ok) throw new Error(response.statusText)

    const body = (await response.json()) as {
      "subsonic-response": { status: string } & T
    }
    const data = body["subsonic-response"]
    return data.status === "ok" ? data : null
  } catch (error) {
    console.error(`Navidrome ${endpoint} failed:`, error)
    return null
  }
}

// One answer shared by every visitor for CACHE_MS so polling never fans out to the lab.
const CACHE_MS = 15_000
// On a Navidrome failure the last good answer stays up this long, then clears.
const STALE_MS = 60_000
let cached: { at: number; okAt: number; track: NowPlayingTrack | null } | null =
  null
let inflight: Promise<NowPlayingTrack | null> | null = null

export async function getCurrentTrackCached() {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.track
  inflight ??= getCurrentTrack()
    .then((track) => {
      const now = Date.now()
      if (track !== undefined) cached = { at: now, okAt: now, track }
      else {
        const okAt = cached?.okAt ?? 0
        const stale = now - okAt < STALE_MS ? (cached?.track ?? null) : null
        cached = { at: now, okAt, track: stale }
      }
      return cached.track
    })
    .finally(() => {
      inflight = null
    })
  return inflight
}

// undefined when Navidrome failed, null when nothing is playing.
export async function getCurrentTrack(): Promise<
  NowPlayingTrack | null | undefined
> {
  const live = await subsonic<{ nowPlaying?: { entry?: SubsonicEntry[] } }>(
    "getNowPlaying",
    {}
  )
  if (!live) return undefined
  // getNowPlaying lists every user's live plays, so a read-only service
  // account can report Malek's. NAVIDROME_LISTENER is whose plays to show.
  const listener = process.env.NAVIDROME_LISTENER ?? process.env.NAVIDROME_USER
  const playing = live.nowPlaying?.entry?.find(
    (entry) => entry.username === listener
  )

  if (playing) {
    return {
      title: playing.title,
      artist: playing.artist,
      coverArt: playing.coverArt ?? null,
      isLive: true,
      kind: "track",
      playedAt: null,
    }
  }

  return null
}

export async function fetchCoverArt(id: string): Promise<Response | null> {
  const request = navidromeFetch("getCoverArt", { id, size: "300" })
  if (!request) return null

  try {
    const response = await request
    return response.ok &&
      response.headers.get("content-type")?.startsWith("image/")
      ? response
      : null
  } catch (error) {
    console.error("Navidrome getCoverArt failed:", error)
    return null
  }
}
