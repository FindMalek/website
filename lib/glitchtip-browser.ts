import {
  captureException,
  init,
  type Breadcrumb,
  type ErrorEvent,
} from "@sentry/browser"

function withoutQuery(url: string) {
  return url.split(/[?#]/)[0]
}

// Queries and hashes can carry typed text (the blog search writes ?q=), so only paths leave the browser.
export function scrubEvent(event: ErrorEvent) {
  const request = event.request
  if (request?.url) request.url = withoutQuery(request.url)
  if (request?.headers?.Referer) {
    request.headers.Referer = withoutQuery(request.headers.Referer)
  }
  if (request) delete request.query_string
  return event
}

export function scrubBreadcrumb(breadcrumb: Breadcrumb) {
  if (breadcrumb.category === "console") return null
  const data = breadcrumb.data
  for (const key of ["from", "to", "url"]) {
    const value = data?.[key]
    if (data && typeof value === "string") data[key] = withoutQuery(value)
  }
  return breadcrumb
}

// A named import keeps the lazy chunk to the core SDK (~24 KB gzipped)
// instead of the whole namespace with replay and feedback.
export function startGlitchtip(options: Parameters<typeof init>[0]) {
  init({
    ...options,
    beforeSend: scrubEvent,
    beforeBreadcrumb: scrubBreadcrumb,
  })
}

export function captureError(error: unknown, area: string) {
  captureException(error, { tags: { area } })
}
