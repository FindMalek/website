import assert from "node:assert/strict"
import { test } from "node:test"

import { getCurrentTrackCached } from "../lib/navidrome"

process.env.NAVIDROME_URL = "http://navidrome.test"
process.env.NAVIDROME_USER = "malek"
process.env.NAVIDROME_PASSWORD = "secret"

const SECOND = 1000
const playing = {
  "subsonic-response": {
    status: "ok",
    nowPlaying: {
      entry: [{ title: "Song", artist: "Band", username: "malek" }],
    },
  },
}
const idle = { "subsonic-response": { status: "ok", nowPlaying: {} } }

function navidrome(t: { mock: typeof test.mock }, start: number) {
  let reply: "playing" | "idle" | "down" = "playing"
  let now = start
  t.mock.method(Date, "now", () => now)
  t.mock.method(globalThis, "fetch", async () =>
    reply === "down"
      ? new Response(null, { status: 502 })
      : Response.json(reply === "playing" ? playing : idle)
  )
  return {
    set: (next: typeof reply) => (reply = next),
    advance: (ms: number) => (now += ms),
  }
}

test("clears the track once playback stops", async (t) => {
  const lab = navidrome(t, 1_000_000)
  assert.equal((await getCurrentTrackCached())?.title, "Song")
  lab.set("idle")
  lab.advance(20 * SECOND)
  assert.equal(await getCurrentTrackCached(), null)
})

test("keeps the track briefly while Navidrome is down, then clears it", async (t) => {
  t.mock.method(console, "error", () => {})
  const lab = navidrome(t, 2_000_000)
  assert.equal((await getCurrentTrackCached())?.title, "Song")
  lab.set("down")
  lab.advance(20 * SECOND)
  assert.equal((await getCurrentTrackCached())?.title, "Song")
  lab.advance(60 * SECOND)
  assert.equal(await getCurrentTrackCached(), null)
})
