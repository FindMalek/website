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

function unregisterAll() {
  navigator.serviceWorker
    .getRegistrations()
    .then((all) => all.forEach((registration) => registration.unregister()))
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
