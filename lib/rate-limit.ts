// In-memory sliding window. The site runs as one container, so a Map is
// enough; it resets on deploy, which is fine for abuse protection.
const hits = new Map<string, number[]>()
const MAX_KEYS = 5000

function recent(key: string, windowMs: number, now: number) {
  return (hits.get(key) ?? []).filter((t) => now - t < windowMs)
}

function prune(windowMs: number, now: number) {
  if (hits.size <= MAX_KEYS) return
  for (const [key, times] of hits) {
    if (times.every((t) => now - t >= windowMs)) hits.delete(key)
  }
  // Still over: drop the oldest keys (Map keeps insertion order).
  for (const key of hits.keys()) {
    if (hits.size <= MAX_KEYS) break
    hits.delete(key)
  }
}

interface Limit {
  key: string
  limit: number
  windowMs: number
}

// Every limit must pass before any of them counts the request, so a
// blocked request doesn't use up someone else's budget.
export function rateLimit(...limits: Limit[]) {
  const now = Date.now()
  for (const { key, limit, windowMs } of limits) {
    if (recent(key, windowMs, now).length >= limit)
      return { ok: false as const }
  }
  for (const { key, windowMs } of limits) {
    hits.delete(key)
    hits.set(key, [...recent(key, windowMs, now), now])
    prune(windowMs, now)
  }
  return { ok: true as const }
}

// Traefik is the only proxy in front of the container and appends the
// address it saw, so the last X-Forwarded-For entry is the one to trust.
export function clientIp(headers: Headers) {
  const forwarded = headers.get("x-forwarded-for")
  const last = forwarded?.split(",").at(-1)?.trim()
  return last || headers.get("x-real-ip") || "unknown"
}
