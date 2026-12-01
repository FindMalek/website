import type { Instrumentation } from "next"

// Traces go to OpenObserve, server errors to GlitchTip. Both stay off until
// their env vars are set, so local runs and the build need nothing.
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
  const Sentry = await import("@sentry/node")
  Sentry.withScope((scope) => {
    scope.setTag("route", context.routePath)
    scope.setTag("route_type", context.routeType)
    scope.setTag("router", context.routerKind)
    scope.setContext("request", { method: request.method, path: request.path })
    Sentry.captureException(error)
  })
  await Sentry.flush(2000)
}
