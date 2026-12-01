import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-proto"
import { resourceFromAttributes } from "@opentelemetry/resources"
import { NodeSDK } from "@opentelemetry/sdk-node"
import { ATTR_SERVICE_NAME } from "@opentelemetry/semantic-conventions"
import * as Sentry from "@sentry/node"

const environment = process.env.OBS_ENVIRONMENT ?? process.env.NODE_ENV

// The exporter reads OTEL_EXPORTER_OTLP_ENDPOINT and _HEADERS itself.
// Next.js and the AI SDK emit their spans once a provider is registered.
if (process.env.OTEL_EXPORTER_OTLP_ENDPOINT) {
  new NodeSDK({
    resource: resourceFromAttributes({
      [ATTR_SERVICE_NAME]: process.env.OTEL_SERVICE_NAME ?? "website",
      "deployment.environment.name": environment,
    }),
    traceExporter: new OTLPTraceExporter(),
    instrumentations: [],
  }).start()
}

if (process.env.GLITCHTIP_DSN) {
  Sentry.init({
    dsn: process.env.GLITCHTIP_DSN,
    environment,
    release: process.env.APP_RELEASE,
    // GlitchTip gets errors only; traces live in OpenObserve.
    tracesSampleRate: 0,
    skipOpenTelemetrySetup: true,
    sendDefaultPii: false,
  })
}
