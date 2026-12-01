// In-memory, so limits are per process and reset on restart. That fits the
// single self-hosted container; more replicas would each get their own budget.
const WINDOW_MS = 10 * 60 * 1000
const PER_IP_LIMIT = 20
const GLOBAL_LIMIT = 200
const MAX_TRACKED_IPS = 5000

const ipHits = new Map<string, number[]>()
let globalHits: number[] = []

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; scope: "ip" | "global"; retryAfterSeconds: number }

// Traefik replaces any client-sent X-Forwarded-For unless the client is in its
// trustedIPs, so the first entry is the real client address.
export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim()
  return forwarded || headers.get("x-real-ip")?.trim() || "unknown"
}

function withinWindow(hits: number[], now: number): number[] {
  return hits.filter((time) => now - time < WINDOW_MS)
}

function blocked(
  scope: "ip" | "global",
  oldest: number,
  now: number
): RateLimitResult {
  return {
    allowed: false,
    scope,
    retryAfterSeconds: Math.max(
      1,
      Math.ceil((oldest + WINDOW_MS - now) / 1000)
    ),
  }
}

function evictIdleIps(now: number) {
  if (ipHits.size <= MAX_TRACKED_IPS) return
  for (const [ip, hits] of ipHits) {
    if (withinWindow(hits, now).length === 0) ipHits.delete(ip)
  }
  for (const ip of ipHits.keys()) {
    if (ipHits.size <= MAX_TRACKED_IPS) break
    ipHits.delete(ip)
  }
}

export function checkChatRateLimit(
  ip: string,
  now = Date.now()
): RateLimitResult {
  globalHits = withinWindow(globalHits, now)
  const hits = withinWindow(ipHits.get(ip) ?? [], now)
  // re-insert so Map order stays least-recently-seen first for eviction
  ipHits.delete(ip)
  ipHits.set(ip, hits)

  if (hits.length >= PER_IP_LIMIT) return blocked("ip", hits[0], now)
  if (globalHits.length >= GLOBAL_LIMIT) {
    return blocked("global", globalHits[0], now)
  }

  hits.push(now)
  globalHits.push(now)
  evictIdleIps(now)
  return { allowed: true }
}
