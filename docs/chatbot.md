# Portfolio chatbot

## Select a provider and model

Set this **server-only** environment variable locally and in the deployment:

```dotenv
AI_MODEL="anthropic:claude-haiku-5-5"
ANTHROPIC_API_KEY="your-key"
```

The format is `provider:model_name`. Changing it requires a server restart or
redeployment. Visitors cannot override it through the chat request.

| Provider  | Example `AI_MODEL`           | Required key        |
| --------- | ---------------------------- | ------------------- |
| Anthropic | `anthropic:claude-haiku-5-5` | `ANTHROPIC_API_KEY` |
| Groq      | `groq:openai/gpt-oss-120b`   | `GROQ_API_KEY`      |
| OpenAI    | `openai:gpt-4.1-mini`        | `OPENAI_API_KEY`    |

Leave unused keys unset, not empty. When `AI_MODEL` is absent, it defaults to
`anthropic:claude-haiku-5-5`. Unknown providers and malformed values are
configuration errors.

## Fallback

`AI_FALLBACK_MODEL` (default `groq:openai/gpt-oss-120b`, needs `GROQ_API_KEY`)
answers when the primary can't. `lib/ai-fallback.ts` wraps both into one model
for `streamText`, so tools, steps and streaming work the same on either.

The turn moves to the fallback when the primary fails **before its first
token** with:

- no key for the primary (it's skipped without a call)
- out of credit or over the workspace spend limit: Anthropic's 400 "credit
  balance is too low" or "reached your specified API usage limits", 402,
  `billing_error`
- 401 or 403 (bad or revoked key), 404 (model gone)
- 429 rate limit, 529 or `overloaded_error`, any 5xx
- 408, or no token within 10 seconds
- network errors (connection refused, reset, DNS)

Any other 4xx (bad request, prompt too large) doesn't fall back, since the
fallback would reject it too. Neither does a visitor cancelling. Once a model
has sent a token the turn stays on it: a failure after that ends the answer
with the usual "Chat hit a snag" line and is recorded, it isn't retried.
After a fallback, the turn's later tool steps stay on the fallback. After an
out-of-credit, bad-key or missing-model failure, the next minute of turns skips
the primary and goes straight to the fallback. GPT-OSS reasoning is never sent
to the browser.

With neither key set the chat answers its friendly 503. Each fallback shows up
in the OpenObserve chat log, as a `chat.model_call` span, as a `chat.fallback`
GlitchTip warning (at most one per model and reason every 10 minutes) and as a
`chat-fallback` Umami event; see
`docs/observability.md`. Groq's GPT-OSS runs with low reasoning effort so its
thinking fits the 600-token step cap. It costs more per token than Haiku 5.5
(`MODEL_PRICES` in `lib/chat-telemetry.ts`), so a long stretch on the fallback
shows up in the cost panel. Set `AI_FALLBACK_MODEL` to the same value as
`AI_MODEL` to turn the fallback off; an invalid value is ignored with a warning.

Model IDs are passed through to the provider. Check that the selected model is
available to the account and supports streaming and tools. For example, the
`openai/` part of Groq's GPT-OSS model ID is a model namespace, not a switch to
the OpenAI API. **Groq does not serve Claude Haiku**; use Anthropic for Haiku.

`config/ai.ts` defines validation and the provider-to-key map.
`lib/ai-model.ts` registers providers with the Vercel AI SDK's
`createProviderRegistry`. To add another provider:

1. Install its compatible `@ai-sdk/*` package.
2. Add its identifier and key name to `AI_PROVIDER_KEYS` in `config/ai.ts`.
3. Register the provider in `lib/ai-model.ts`.
4. Add its optional key to `env.ts` and `.env.example`.
5. Document an example here and verify tool calling with that model.

Provider-specific settings stay conditional. Anthropic receives a five-minute
cache breakpoint on the shared system prompt. Haiku 5.5 uses medium effort
with thinking disabled; those settings are not applied blindly to other models.

## Context and retrieval

The shared prompt contains a compact biography, contact details, career timeline,
project/work summaries, and published blog titles and tags. It does **not**
contain every case study, blog body, playlist, or past search result.

The current page supplies its known title and subject, not an arbitrary page body.
For deeper questions, `searchPortfolio` selects one to three relevant topics:
projects, work, blog, about, books, music, resume, stack, or contributions.

Search ranks passages by title, keyword, and body matches, then returns at most
four excerpts of up to 1,600 characters each, with source titles and URLs.
It removes MDX author comments and excludes draft projects and posts, including
in development. Spotify is fetched only for music questions. Resume details use
the existing cached live resume with its checked-in fallback.

Search is local keyword retrieval, not embeddings or paid web search. The model
is instructed to use specific names and English index keywords even when answering
in French or Arabic, retrieve evidence before explaining technical details, and
acknowledge missing information rather than invent it. Broad comparisons may
need a separate search for each project.

Previous search excerpts are omitted from subsequent requests; the conversation
keeps the answers, and the model can retrieve evidence again if needed. This
shrinks request size. Source URLs stay internal for grounding; the interface does
not display source lists, counts, or citation panels.

## Reply style and activity

Substantive answers normally target 60–110 words, with up to 160 when a detailed
answer is requested. Greetings and simple facts stay shorter. The tone is warm,
specific, and conversational, with an optional relevant follow-up rather than a
sales pitch at the end of every message.

The interface renders text and tool parts in their actual stream order. It shows
preparation/writing status, named lookup activity, a simple completion label, and
tool failures. It does not fabricate research stages or expose hidden reasoning.
Text streams word by word with a small delay; activity fades respect reduced
motion and use polite screen-reader announcements.

## Loading and errors

The AI SDK and the transcript renderer are not in any page's first load.
`ChatProvider` imports `providers/chat-engine.tsx` on the first hover, focus or
click of "Ask me", or when a draft is seeded. A message sent before it arrives
waits and goes out once it loads. If the engine chunk fails, the dock shows
"Couldn't load the chat" with Retry; hover doesn't retry, a click does. If the
transcript renderer's chunk fails, messages show as plain text.

There is no page reload on errors. A failed request shows the sentence from the
API's `{ error }` body (anything else gets a generic line) and an action picked
by its `code`:

- no code (503, 500, network): Retry resends the last message.
- `rate-limited` (429): no button; retrying would fail the same way.
- `invalid` (400): Start over clears the history, which the server refused, and
  puts the last question back in the input.

The input stops at 2,000 characters, with a counter near the limit, and seeded
drafts are cut to the same length.

## Cost controls and remaining limits

- At most three model steps per response: up to two tool rounds, then an answer
  with tool calling disabled on the final step.
- At most 600 output tokens per step, including tool arguments and any reasoning.
- No automatic model-request retries; a failing primary falls back once to
  `AI_FALLBACK_MODEL` (above).
- In-memory rate limit (`allowChat` in `lib/chatbot-request.ts`): 10 messages a
  minute and 80 a day per IP, 30 a minute and 500 a day across everyone, then
  a 429.
- Twelve recent messages; old retrieval payloads are reduced before transmission.
- Text-only visitor input, up to 2,000 characters per message and a 48 KB request.
- Request cancellation propagates to the model. The route has a 30-second
  deployment execution limit.
- `chat.usage` logs the selected model, input/output tokens, and cache reads/writes,
  not conversation text. These logs are **not** a persistent billing ledger.

The $10/year target is a traffic-dependent goal, **not an enforced annual cap**.
Detailed retrieval answers cost more than a simple one-step answer, and models
have different prices. Cache writes also cost money, and sparse traffic may not
get cache hits. Changing the model can significantly change the budget.

Before exposing the endpoint publicly, configure provider/workspace spending
limits and deployment-level rate limiting or bot protection. A strict annual
cap requires a durable usage ledger with atomic reservations across server
instances; an in-memory counter is not sufficient. None of those external
controls are configured by these code changes. Check the grant's expiry date too.

## Verification

The local request/retrieval/activity tests run without paid model calls:

```sh
pnpm dlx esbuild@0.28.1 evals/*.test.ts --bundle --platform=node --jsx=automatic --alias:next/headers=./evals/fakes/next-headers.ts --alias:server-only=next/dist/compiled/server-only/empty.js --outdir=.next/tests
SKIP_ENV_VALIDATION=1 node --test .next/tests/*.js
```

That also runs the server tests: rate limits, the contact email, now playing,
GlitchTip scrubbing and the site URL.

After configuring a real key, start the site and run `pnpm eval:chat` to check
factual answers and contact tools. Against a deployed site (`EVAL_BASE_URL`), set the
same `CHAT_RATE_LIMIT_BYPASS_TOKEN` on the server and in your shell, or the
rate limit answers 429 after 10 questions. The eval sends it as
`x-chat-bypass`; leave the variable unset in production otherwise. This uses the selected provider and spends
API credits. Also manually check multi-turn follow-ups, activity indicators,
tool errors, cancellation, French/Arabic responses, and mobile/reduced-motion UI.
