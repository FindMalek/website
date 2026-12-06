import { createHash } from "node:crypto"

const TIMEOUT_MS = 5000
// A fixed salt keeps the token stable so Next can cache these fetches.
const SALT = "findmalek"

export interface NowPlayingTrack {
  title: string
  artist: string
  coverArt: string | null
  isLive: boolean
  kind: "track" | "album"
  playedAt: string | null
}

interface SubsonicAlbum {
  name: string
  artist: string
  coverArt?: string
  played?: string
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

function buildUrl(endpoint: string, params: Record<string, string>) {
  const config = getConfig()
  if (!config) return null

  const query = new URLSearchParams({
    u: config.user,
    t: createHash("md5")
      .update(config.password + SALT)
      .digest("hex"),
    s: SALT,
    v: "1.16.1",
    c: "findmalek",
    f: "json",
    ...params,
  })

  return `${config.url}/rest/${endpoint}?${query}`
}

async function subsonic<T>(
  endpoint: string,
  params: Record<string, string>,
  revalidate: number
): Promise<T | null> {
  const url = buildUrl(endpoint, params)
  if (!url) return null

  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate },
    })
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

// One in-process answer shared by every visitor for 45s, and the last good
// one kept when Navidrome is down, so polling never fans out to the lab.
const CACHE_MS = 45_000
let cached: { at: number; track: NowPlayingTrack | null } | null = null
let inflight: Promise<NowPlayingTrack | null> | null = null

export async function getCurrentTrackCached() {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.track
  inflight ??= getCurrentTrack()
    .then((track) => {
      if (track || !cached) cached = { at: Date.now(), track }
      else cached = { at: Date.now(), track: cached.track }
      return cached.track
    })
    .finally(() => {
      inflight = null
    })
  return inflight
}

export async function getCurrentTrack(): Promise<NowPlayingTrack | null> {
  const live = await subsonic<{ nowPlaying?: { entry?: SubsonicEntry[] } }>(
    "getNowPlaying",
    {},
    0
  )
  const playing = live?.nowPlaying?.entry?.find(
    (entry) => entry.username === process.env.NAVIDROME_USER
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

  const recent = await subsonic<{ albumList2?: { album?: SubsonicAlbum[] } }>(
    "getAlbumList2",
    { type: "recent", size: "1" },
    60
  )
  const album = recent?.albumList2?.album?.[0]
  if (!album) return null

  return {
    title: album.name,
    artist: album.artist,
    coverArt: album.coverArt ?? null,
    isLive: false,
    kind: "album",
    playedAt: album.played ?? null,
  }
}

export async function fetchCoverArt(id: string): Promise<Response | null> {
  const url = buildUrl("getCoverArt", { id, size: "300" })
  if (!url) return null

  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    return response.ok &&
      response.headers.get("content-type")?.startsWith("image/")
      ? response
      : null
  } catch (error) {
    console.error("Navidrome getCoverArt failed:", error)
    return null
  }
}
