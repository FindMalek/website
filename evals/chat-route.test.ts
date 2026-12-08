import assert from "node:assert/strict"
import { test } from "node:test"

import { POST } from "../app/api/chat/route"

test("answers 429 with the usual error JSON once a visitor is over the limit", async () => {
  const send = () =>
    POST(
      new Request("http://localhost/api/chat", {
        method: "POST",
        headers: { "x-forwarded-for": "203.0.113.40" },
        body: "{}",
      })
    )
  for (let sent = 0; sent < 10; sent++) assert.equal((await send()).status, 400)
  const limited = await send()
  assert.equal(limited.status, 429)
  assert.ok(Number(limited.headers.get("Retry-After")) >= 1)
  assert.match((await limited.json()).error, /Too many messages/)
})
