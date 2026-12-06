// Loaded only on the Node.js runtime. Each tool is imported only when its
// env is set, so a run without them pays for none of it.

import type { NodeSDKConfiguration } from "@opentelemetry/sdk-node"

import { obsEnvironment as environment } from "@/lib/obs-environment"

type SpanExporter = NodeSDKConfiguration["traceExporter"]
type ReadableSpan = Parameters<SpanExporter["export"]>[0][number]

const URL_ATTRIBUTES = ["http.target", "http.url", "url.full"]

function withoutQuery(value: string) {
  return value.split(/[?#]/)[0]
}

// Next puts the full URL, query included, in request and fetch spans; queries can carry search text or tokens.
function redactSpan(span: ReadableSpan): ReadableSpan {
  const attributes = { ...span.attributes }
  for (const key of URL_ATTRIBUTES) {
    const value = attributes[key]
    if (typeof value === "string") attributes[key] = withoutQuery(value)
  }
  return Object.create(span, {
    name: { value: withoutQuery(span.name) },
    attributes: { value: attributes },
  })
}

function redactingExporter(exporter: SpanExporter): SpanExporter {
  return {
    export: (spans, done) => exporter.export(spans.map(redactSpan), done),
    shutdown: () => exporter.shutdown(),
    forceFlush: () => exporter.forceFlush?.() ?? Promise.resolve(),
  }
}

async function startTracing() {
  if (!process.env.OTEL_EXPORTER_OTLP_ENDPOINT) return
  const [
    { NodeSDK },
    { OTLPTraceExporter },
    { resourceFromAttributes },
    { ATTR_SERVICE_NAME },
    { registerTelemetry },
    { OpenTelemetry },
  ] = await Promise.all([
    import("@opentelemetry/sdk-node"),
    import("@opentelemetry/exporter-trace-otlp-proto"),
    import("@opentelemetry/resources"),
    import("@opentelemetry/semantic-conventions"),
    import("ai"),
    import("@ai-sdk/otel"),
  ])

  // The exporter reads OTEL_EXPORTER_OTLP_ENDPOINT (OpenObserve's
  // /api/<org> base; it appends /v1/traces) and OTEL_EXPORTER_OTLP_HEADERS.
  new NodeSDK({
    resource: resourceFromAttributes({
      [ATTR_SERVICE_NAME]: process.env.OTEL_SERVICE_NAME ?? "website",
      "deployment.environment.name": environment,
    }),
    traceExporter: redactingExporter(new OTLPTraceExporter()),
    instrumentations: [],
  }).start()

  // AI SDK 7 only emits spans through a registered integration.
  // runtimeContext puts the chat's conversation id and persona on its spans.
  registerTelemetry(new OpenTelemetry({ runtimeContext: true }))
}

let sentry: typeof import("@sentry/node") | null = null

async function startErrors() {
  if (!process.env.GLITCHTIP_DSN) return
  const [client, { dropConsoleBreadcrumb }] = await Promise.all([
    import("@sentry/node"),
    import("@/lib/chat-telemetry"),
  ])
  sentry = client
  sentry.init({
    dsn: process.env.GLITCHTIP_DSN,
    environment,
    release: process.env.APP_RELEASE,
    // Errors only. Leaving tracesSampleRate unset keeps Sentry's own
    // performance integrations off; traces go to OpenObserve.
    skipOpenTelemetrySetup: true,
    sendDefaultPii: false,
    beforeBreadcrumb: dropConsoleBreadcrumb,
  })
}

export const ready = Promise.all([startTracing(), startErrors()])

export async function captureRequestError(
  error: unknown,
  request: { method: string; path: string },
  context: { routePath: string; routeType: string; routerKind: string }
) {
  await ready
  if (!sentry) return
  const client = sentry
  client.withScope((scope) => {
    scope.setTag("route", context.routePath)
    scope.setTag("route_type", context.routeType)
    scope.setTag("router", context.routerKind)
    // The query string can carry anything; keep the path only.
    scope.setContext("request", {
      method: request.method,
      path: request.path.split("?")[0],
    })
    if (typeof error === "object" && error && "digest" in error) {
      scope.setTag("digest", String((error as { digest: unknown }).digest))
    }
    client.captureException(error)
  })
  await client.flush(2000)
}
