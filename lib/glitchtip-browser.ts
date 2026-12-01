import { init } from "@sentry/browser"

// A named import keeps the lazy chunk to the core SDK (~24 KB gzipped)
// instead of the whole namespace with replay and feedback.
export function startGlitchtip(options: Parameters<typeof init>[0]) {
  init(options)
}
