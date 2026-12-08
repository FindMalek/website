// In-memory sliding window: the site runs as one container and a reset on deploy is fine.
interface Entry {
  times: number[]
  windowMs: number
}

const hits = new Map<string, Entry>()
const MAX_KEYS = 5000

function recent(key: string, windowMs: number, now: number) {
  return (hits.get(key)?.times ?? []).filter((t) => now - t < windowMs)
}

function prune(now: number) {
  if (hits.size <= MAX_KEYS) return
  for (const [key, { times, windowMs }] of hits) {
    if (times.every((t) => now - t >= windowMs)) hits.delete(key)
  }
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

// Every limit must pass before any of them counts, so a blocked request doesn't spend another key's budget.
export function rateLimit(...limits: Limit[]) {
  const now = Date.now()
  let waitMs = 0
  for (const { key, limit, windowMs } of limits) {
    const times = recent(key, windowMs, now)
    if (times.length >= limit) {
      waitMs = Math.max(waitMs, times[times.length - limit] + windowMs - now)
    }
  }
  if (waitMs > 0) {
    return {
      ok: false as const,
      retryAfterSeconds: Math.max(1, Math.ceil(waitMs / 1000)),
    }
  }
  for (const { key, windowMs } of limits) {
    const times = [...recent(key, windowMs, now), now]
    // Re-insert so the Map order puts recently used keys last for prune().
    hits.delete(key)
    hits.set(key, { times, windowMs })
  }
  prune(now)
  return { ok: true as const }
}

// One IPv6 visitor usually owns a whole /64, so keying by full address is free to rotate.
function ipKey(ip: string) {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip)
  if (mapped) return mapped[1]
  if (!ip.includes(":")) return ip
  const [head = "", tail = ""] = ip.split("%")[0].split("::")
  const left = head ? head.split(":") : []
  const right = tail ? tail.split(":") : []
  const zeros = Array<string>(Math.max(0, 8 - left.length - right.length)).fill(
    "0"
  )
  const prefix = [...left, ...zeros, ...right]
    .slice(0, 4)
    .map((group) => parseInt(group, 16).toString(16))
  return `${prefix.join(":")}::/64`
}

// Dokploy's Traefik sets no forwardedHeaders.trustedIPs, so it drops client-sent X-Forwarded-For and the last entry is the peer it saw. Revisit if a CDN goes in front.
export function clientIp(headers: Headers) {
  const forwarded = headers.get("x-forwarded-for")
  const last = forwarded?.split(",").at(-1)?.trim()
  return ipKey(last || headers.get("x-real-ip") || "unknown")
}
