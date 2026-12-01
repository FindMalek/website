import { clientIp, rateLimit } from "@/lib/rate-limit"

// Proxies the guesswork landing page's own playground API so the case
// study terminal ranks with the real model. That API only ever ranks a
// fixed fake history, so nothing a visitor types is stored anywhere.
const UPSTREAM = "https://guesswork.findmalek.com/api/suggest"

export async function POST(request: Request) {
  // Under the upstream's own limits (30 a minute, 3,000 a day, and every
  // visitor here shares one upstream IP), so one person can't drain it.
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

  const body = (await request.json().catch(() => null)) as {
    typed?: unknown
  } | null
  const typed = typeof body?.typed === "string" ? body.typed.slice(0, 100) : ""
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
