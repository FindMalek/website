"use client"

import { useEffect } from "react"

function isLocalHost(hostname: string) {
  return (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname === "127.0.0.1" ||
    hostname === "[::1]"
  )
}

// The page usually runs this before the kill worker's activate does, so it
// clears the worker's caches itself. Only its own names, so other apps on a
// shared localhost port keep theirs.
const WORKER_CACHE = /^(pages|static|images)-/

function unregisterAll() {
  navigator.serviceWorker
    .getRegistrations()
    .then((all) =>
      Promise.all(all.map((registration) => registration.unregister()))
    )
    .then(() => window.caches?.keys() ?? [])
    .then((keys) =>
      Promise.all(
        keys
          .filter((key) => WORKER_CACHE.test(key))
          .map((key) => window.caches.delete(key))
      )
    )
    .catch(() => {})
}

// Registers /sw.js (app/sw.js/route.ts) once the page has loaded, so the
// worker's own downloads never compete with the first visit.
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return
    if (!("serviceWorker" in navigator)) return
    // `next start` on localhost would leave a worker behind for whatever
    // runs on that port next. The kill switch is in docs/deploy.md.
    if (
      isLocalHost(window.location.hostname) ||
      process.env.NEXT_PUBLIC_SW_KILL_SWITCH === "1"
    ) {
      unregisterAll()
      return
    }
    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {})
    }
    if (document.readyState === "complete") {
      register()
      return
    }
    window.addEventListener("load", register, { once: true })
    return () => window.removeEventListener("load", register)
  }, [])

  return null
}
