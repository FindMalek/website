# Observability

Three self-hosted tools on the home lab, each off until its env vars are set.

| Tool | What it gets | Env |
|---|---|---|
| GlitchTip | Browser errors (`instrumentation-client.ts`, loaded when idle) and server errors (`onRequestError` in `instrumentation.ts`). Environment is `production`, `staging`, `preview` or `development`. | `NEXT_PUBLIC_GLITCHTIP_DSN` (build arg), `GLITCHTIP_DSN`, `OBS_ENVIRONMENT` |
| OpenObserve | OpenTelemetry traces from the server: Next.js request spans and AI SDK spans per chat model call and tool step (`functionId: portfolio-chat`, through `@ai-sdk/otel` registered in `instrumentation.node.ts`). Prompts and outputs are not recorded. The endpoint is OpenObserve's `/api/<org>` base; the exporter appends `/v1/traces`. | `OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_EXPORTER_OTLP_HEADERS`, `OTEL_SERVICE_NAME` |
| Umami | Page views and the custom events below, counted only on the host the build is for (`data-domains` from `NEXT_PUBLIC_APP_URL`). Query strings are excluded (`data-exclude-search`), so blog searches and UTM tags never become page views. Previews report to a separate Umami site (`website preview`), production to `website`. | `NEXT_PUBLIC_UMAMI_URL`, `NEXT_PUBLIC_UMAMI_WEBSITE_ID` (build args) |

## Umami events

| Event | Data | Where |
|---|---|---|
| `chat-open` | page | first focus of the dock input |
| `chat-message` | persona, guess, turn, length (short/medium/long), page | each message sent to the bot |
| `chat-tool` | tool | each tool the bot opens (pricing, email, meeting, CV) |
| `message-sent`, `message-error` | persona, guess | the message box on the homepage |
| `contact-click`, `dock-click`, `logo-click`, `work-card`, `archive-click`, `post-click`, `oss-click`, `case-next`, `footer-click` | target | `data-umami-event` attributes |
| `demo-eval-run`, `demo-guesswork`, `demo-compare`, `demo-shot-switch`, `demo-gallery`, `demo-embed-open`, `demo-location-race`, `demo-homelab-map` | per demo | interactive case-study blocks |
| `scroll-depth` | page, depth (25/50/75/100) | every page |
| `web-vital` | name, rating, value, page | Core Web Vitals |
| `theme`, `supernova` | | theme switch, clicking empty sky |

## Personas

`lib/persona.ts` guesses who is writing from the words they use: `recruiter`, `client`, `engineer` or `visitor`. Only the label is sent, never the text. The strongest guess in a session sticks (recruiter > client > engineer > visitor) and is attached to the Umami session with `umami.identify({ persona, persona_source })`, so every later event in that session can be filtered by persona. The session also records its landing page and referrer host.

The guess is a keyword match, not a model call: cheap, private, and wrong sometimes. Treat it as a filter, not a fact.

## Privacy

- No typed text leaves the browser: not chat messages, not the message box, not blog searches.
- GlitchTip gets the request path without its query string, and the error's `digest`. Browser events and breadcrumbs drop the query and hash too.
- Trace spans keep URLs without their query string. Navidrome credentials go in a POST body, never a URL.
- Server-side Sentry and OpenTelemetry are only imported when their env is set.
- Logos are served from `/public/logos`, so visitors' IPs don't go to GitHub.
