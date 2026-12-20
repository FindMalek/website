import { z } from "zod/v3"

import { clientIp, rateLimit } from "@/lib/rate-limit"

// Proxies guesswork's own playground API, which only ranks a fixed fake history, so nothing typed is stored.
const UPSTREAM = "https://guesswork.findmalek.com/api/suggest"

export async function POST(request: Request) {
  // Stays under the upstream's 30/min and 3,000/day, which every visitor here shares through one IP.
  const allowed = rateLimit(
    {
      key: `guesswork:${clientIp(request.headers)}`,
      limit: 12,
      windowMs: 60_000,
    },
    { key: "guesswork:all", limit: 25, windowMs: 60_000 },
    { key: "guesswork:day", limit: 2_500, windowMs: 86_400_000 }
  )
  if (!allowed.ok) return Response.json({ ok: false, reason: "rate_limited" })

  const body = z
    .object({ typed: z.string() })
    .safeParse(await request.json().catch(() => null))
  const typed = body.success ? body.data.typed.slice(0, 100) : ""
  if (!typed.trim()) return Response.json({ ok: true, suggestion: null })

  try {
    const response = await fetch(UPSTREAM, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ typed }),
      signal: AbortSignal.timeout(6000),
    })
    return Response.json(await response.json())
  } catch {
    return Response.json({ ok: false, reason: "provider_error" })
  }
}
