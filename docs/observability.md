# Observability

Three self-hosted tools on the home lab, each off until its env vars are set.

| Tool | What it gets | Env |
|---|---|---|
| GlitchTip | Browser errors (`instrumentation-client.ts`, loaded when idle) and server errors (`onRequestError` in `instrumentation.ts`). Environment is `production`, `staging`, `preview` or `development`. | `NEXT_PUBLIC_GLITCHTIP_DSN` (build arg), `GLITCHTIP_DSN`, `OBS_ENVIRONMENT` |
| OpenObserve | OpenTelemetry traces from the server: Next.js request spans and AI SDK spans per chat model call and tool step (`functionId: portfolio-chat`, through `@ai-sdk/otel` registered in `instrumentation.node.ts`). Prompts and outputs are not recorded. The endpoint is OpenObserve's `/api/<org>` base; the exporter appends `/v1/traces`. | `OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_EXPORTER_OTLP_HEADERS`, `OTEL_SERVICE_NAME` |
| OpenObserve chat log | One record per chat turn (below) in the `website_chat` stream when `OBS_ENVIRONMENT` (or, without it, `NODE_ENV`) is exactly `production`, `website_chat_preview` for any other value, sent with Next's `after()` from `lib/chat-telemetry.ts`. Reuses the OTLP endpoint and its `Authorization` header, so it is on exactly when traces are. `OPENOBSERVE_CHAT_STREAM` overrides the stream name. | `OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_EXPORTER_OTLP_HEADERS`, `OBS_ENVIRONMENT`, `OPENOBSERVE_CHAT_STREAM` (optional) |
| Umami | Page views and the custom events below, counted only on the host the build is for (`data-domains` from `NEXT_PUBLIC_APP_URL`). Query strings are excluded (`data-exclude-search`), so blog searches and UTM tags never become page views. Previews report to a separate Umami site (`website preview`), production to `website`. | `NEXT_PUBLIC_UMAMI_URL`, `NEXT_PUBLIC_UMAMI_WEBSITE_ID` (build args) |

## Chat log

Each `/api/chat` request writes one record to OpenObserve's JSON ingest (`<endpoint>/<stream>/_json`) after the response has finished:

| Field | What |
| --- | --- |
| `conversation_id` | random id per chat, kept in `sessionStorage["chat-conversation"]` and renewed on a chat's first message (a reload clears the chat); no cookie, IP or user agent |
| `turn`, `page`, `persona`, `locale` | user message count in the chat, route, the persona guess, the first `Accept-Language` tag |
| `message`, `answer` | what the visitor and the bot said, emails (except `@findmalek.com`) and phone numbers replaced with `[email]` / `[phone]`. Never the system prompt or retrieved passages |
| `tool_names`, `tool_calls` | tools the bot called, with the search query and topics (JSON string) |
| `fallback_from`, `fallback_reason` | set when the turn left its primary model (see `docs/chatbot.md`), e.g. `anthropic:claude-haiku-5-5` and `billing`; `model` is then the fallback that answered |
| `model`, `input_tokens`, `output_tokens`, `cache_read_tokens`, `cache_write_tokens`, `reasoning_tokens`, `cost_usd` | usage summed over every step; cost from `MODEL_PRICES` in `lib/chat-telemetry.ts` (prices and their source date in the comment there). `cost_usd` is null for an unknown model id, and for a turn aborted before its first step finished (the provider reports no usage for it) |
| `ttft_ms`, `latency_ms` | time to the first answer text and to the end of the turn, from the request |
| `finish_reason`, `failed`, `error`, `error_kind` | `stop`, `tool-calls`, `length`, `error`, or `aborted` when the visitor closes or interrupts the reply (the partial answer is kept); `error_kind` is `provider`, `tool` or `route` |
| `trace_id`, `environment` | the request's trace in the default stream, and `production` / `preview` |

Failures also go to GlitchTip, tagged `conversation_id`, `chat_failure`, `model`, `provider`, `reason` (provider failures), `fallback_used`, `persona` and `trace_id`. Aborts go there as one `chat.aborted` info event. Each fallback is a `chat.fallback` warning tagged `provider`, `model` (the one that failed), `fallback_model` and `reason`, grouped into one issue per model and reason and sent at most once per 10 minutes for each.

Every model attempt also gets its own `chat.model_call` span (`lib/ai-fallback.ts`) with `gen_ai.provider.name`, `gen_ai.request.model`, `chat.model_id`, `chat.fallback_used`, `chat.fallback_from`, `chat.failure_reason` (on a failed attempt), `chat.latency_ms`, `chat.ttft_ms`, `chat.finish_reason` and `gen_ai.usage.input_tokens` / `output_tokens`. A visitor abort marks the attempt `chat.aborted` instead of failed. The request span and the AI SDK spans carry `chat.conversation_id` / `chat.persona` (`ai.settings.context.*` on AI SDK spans), so a record leads to its trace and back.

Logging never blocks or breaks the chat: it runs after the response, times out after 5 s, and a failed ingest is one `chat.log failed` warning in the container log. Every turn also prints `chat.usage` (tokens and cost) to the container log.

Streams keep 90 days. The "Website chat" dashboard lives in OpenObserve (`docs/openobserve/website-chat-dashboard.json` is a copy to import with Dashboards, Import): conversations and turns per day, cost per day and month to date, top questions, failed turns, tools, persona split, p50/p95 latency and time to first token, and the latest turns.

The chat panel says chats are saved and asks people not to share private details.

## Umami events

| Event | Data | Where |
|---|---|---|
| `chat-open` | page | first focus of the dock input |
| `chat-message` | persona, guess, turn, length (short/medium/long), page | each message sent to the bot |
| `chat-tool` | tool | each tool the bot opens (pricing, email, meeting, CV) |
| `chat-fallback` | page | an answer that came from the fallback model, once per answer |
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
- Chat messages and answers are kept in the OpenObserve chat log only, with emails and phone numbers masked. GlitchTip gets a chat failure's error type and stack frames, never its message, since that can quote tool input.
- GlitchTip gets the request path without its query string, and the error's `digest`. Browser events and breadcrumbs drop the query and hash too.
- Trace spans keep URLs without their query string. Navidrome credentials go in a POST body, never a URL.
- Server-side Sentry and OpenTelemetry are only imported when their env is set.
- Logos are served from `/public/logos`, so visitors' IPs don't go to GitHub.
