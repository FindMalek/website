// Loads the GlitchTip SDK only when something fails. Without a DSN the SDK
// was never initialised, so the capture is a no-op.
export function reportError(error: unknown, area: string) {
  import("@/lib/glitchtip-browser")
    .then(({ captureError }) => captureError(error, area))
    .catch(() => {})
}
