import type { Instrumentation } from "next"

// Traces go to OpenObserve, server errors to GlitchTip. Both stay off until
// their env vars are set. See docs/observability.md.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./instrumentation.node")
  }
}

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context
) => {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !process.env.GLITCHTIP_DSN) {
    return
  }
  const { captureRequestError } = await import("./instrumentation.node")
  await captureRequestError(error, request, context)
}
