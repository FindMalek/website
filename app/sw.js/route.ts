// The service worker, served from the root so it controls every page.
// Prerendered at build, so VERSION changes with every deploy and the new
// worker drops the old build's pages on activate. Hashed /_next/static files
// keep their cache across deploys: a stale page served offline still finds
// the chunks it was built with.
export const dynamic = "force-static"

const VERSION = Date.now().toString(36)

const SCRIPT = `const VERSION = "${VERSION}"
const PAGES = \`pages-\${VERSION}\`
// Hashed file names never change content, so these survive deploys.
const STATIC = "static-v1"
const IMAGES = "images-v1"
const OFFLINE = "/offline"
const NETWORK_TIMEOUT_MS = 3000

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then(async (cache) => {
        // The page that registered the worker loaded before it existed.
        const open = await self.clients.matchAll({
          type: "window",
          includeUncontrolled: true,
        })
        const here = open
          .map((client) => new URL(client.url))
          .filter((url) => url.origin === self.location.origin)
          .map((url) => url.pathname + url.search)
        await cache.add(OFFLINE)
        await Promise.all(
          [...new Set(["/", ...here])].map((url) =>
            cache.add(url).catch(() => {})
          )
        )
      })
      .then(() => self.skipWaiting())
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("pages-") && key !== PAGES)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  )
})

async function trim(name, max) {
  const cache = await caches.open(name)
  const keys = (await cache.keys()).filter(
    (key) => new URL(key.url).pathname !== OFFLINE
  )
  for (const key of keys.slice(0, Math.max(0, keys.length - max))) {
    await cache.delete(key)
  }
}

function cacheable(response) {
  return (
    response.ok &&
    response.type === "basic" &&
    !/no-store/.test(response.headers.get("Cache-Control") || "")
  )
}

async function put(name, request, response, max) {
  if (!cacheable(response)) return
  const cache = await caches.open(name)
  await cache.put(request, response)
  await trim(name, max)
}

async function cacheFirst(event) {
  const cached = await caches.match(event.request)
  if (cached) return cached
  const response = await fetch(event.request)
  event.waitUntil(put(STATIC, event.request, response.clone(), 300))
  return response
}

async function staleWhileRevalidate(event) {
  const cached = await caches.match(event.request)
  const network = fetch(event.request).then((response) => {
    event.waitUntil(put(IMAGES, event.request, response.clone(), 120))
    return response
  })
  if (cached) {
    event.waitUntil(network.catch(() => {}))
    return cached
  }
  return network
}

// Fresh HTML when the network answers in time; the copy from the last visit
// when it doesn't (or is offline); the offline page when there is no copy.
async function page(event) {
  const network = fetch(event.request).then((response) => {
    event.waitUntil(put(PAGES, event.request, response.clone(), 60))
    return response
  })
  const cached = await caches.match(event.request, { cacheName: PAGES })
  if (cached) {
    event.waitUntil(network.catch(() => {}))
    const timeout = new Promise((resolve) =>
      setTimeout(() => resolve(cached), NETWORK_TIMEOUT_MS)
    )
    // A 5xx mid-deploy shouldn't replace the copy they already have.
    const fresh = network.then(
      (response) => (response.status >= 500 ? cached : response),
      () => cached
    )
    return Promise.race([fresh, timeout])
  }
  try {
    return await network
  } catch {
    return (await caches.match(OFFLINE, { cacheName: PAGES })) || Response.error()
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET" || request.headers.has("range")) return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith("/api/") || url.pathname === "/sw.js") return

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(event))
  } else if (request.mode === "navigate") {
    event.respondWith(page(event))
  } else if (
    request.destination === "image" ||
    url.pathname.startsWith("/_next/image")
  ) {
    event.respondWith(staleWhileRevalidate(event))
  }
})
`

export function GET() {
  return new Response(SCRIPT, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  })
}
