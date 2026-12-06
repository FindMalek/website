"use client"

import { useEffect } from "react"

// Registers /sw.js (app/sw.js/route.ts) once the page has loaded, so the
// worker's own downloads never compete with the first visit.
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return
    if (!("serviceWorker" in navigator)) return
    // `next start` on localhost would leave a worker behind for whatever
    // runs on that port next.
    if (["localhost", "127.0.0.1"].includes(window.location.hostname)) {
      navigator.serviceWorker
        .getRegistrations()
        .then((all) => all.forEach((registration) => registration.unregister()))
        .catch(() => {})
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
