// Browser errors to GlitchTip. The SDK loads when the page is idle, so it
// never competes with the first paint.
const dsn = process.env.NEXT_PUBLIC_GLITCHTIP_DSN

if (dsn && typeof window !== "undefined") {
  const environment = window.location.hostname.includes(".preview.")
    ? "preview"
    : window.location.hostname === "localhost"
      ? "development"
      : "production"

  const start = () => {
    import("@/lib/glitchtip-browser").then(({ startGlitchtip }) => {
      startGlitchtip({
        dsn,
        environment,
        tracesSampleRate: 0,
        ignoreErrors: [
          // Extensions and ad blockers, not the site.
          /ResizeObserver loop/,
          /extension:\/\//,
        ],
      })
    })
  }

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(start, { timeout: 4000 })
  } else {
    setTimeout(start, 2000)
  }
}
