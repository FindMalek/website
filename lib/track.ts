// Umami custom events and session data. Calls made before the tracker has
// loaded are queued for a few seconds, then dropped; tracking never throws.

type EventData = Record<string, string | number | boolean>

interface Umami {
  track: (name: string, data?: EventData) => void
  identify: (data: EventData) => void
}

declare global {
  interface Window {
    umami?: Umami
  }
}

const queue: Array<(umami: Umami) => void> = []
let polling = false

const ENABLED = Boolean(process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID)

function withUmami(fn: (umami: Umami) => void) {
  if (!ENABLED || typeof window === "undefined") return
  if (window.umami) {
    try {
      fn(window.umami)
    } catch {}
    return
  }
  queue.push(fn)
  if (polling) return
  polling = true
  let tries = 0
  const timer = setInterval(() => {
    tries += 1
    if (window.umami) {
      clearInterval(timer)
      polling = false
      for (const queued of queue.splice(0)) {
        try {
          queued(window.umami)
        } catch {}
      }
    } else if (tries > 40) {
      clearInterval(timer)
      polling = false
      queue.length = 0
    }
  }, 250)
}

export function track(name: string, data?: EventData) {
  withUmami((umami) => umami.track(name, data))
}

export function identify(data: EventData) {
  withUmami((umami) => umami.identify(data))
}
