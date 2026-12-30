# Deploy

The site runs on the homelab (`the-keep`) under Dokploy, built from the repo
`Dockerfile` (Next.js `output: "standalone"`, Node 24 alpine, non-root, port
3000, `HEALTHCHECK` on `/api/health`). DNS for every domain is on Cloudflare (DNS only, no proxy).

## Production

- Dokploy project `website`, application `website-production`.
- Source: `https://github.com/FindMalek/website.git`, branch `main`, Dockerfile build.
- Auto deploy: a GitHub `push` webhook on the repo calls
  `https://dokploy.findmalek.engineer/api/deploy/<refreshToken>`; Dokploy
  only builds when the pushed branch is `main`.
- Domains: `malek.engineer` is the canonical host. `www.malek.engineer`,
  `malekgarahellal.com`, `findmalek.com` and `malek.engineering` (with and
  without `www`) redirect to it through the app's Dokploy redirects.
  `website.findmalek.engineer` serves the site too.
- `NEXT_PUBLIC_APP_URL` (Environment and Build args) must be
  `https://malek.engineer` or unset: canonical URLs, the sitemap, OG images and
  the only host Umami counts all come from it.
- The `malekgarahellal.com` redirect skips `/sw.js`, so browsers that still have
  that host's service worker can fetch the version that removes itself.
- Env and build args live in the Dokploy app (Environment tab). Nothing secret
  is in the repo.

## CI

`.github/workflows/ci.yml` runs on every PR and every push to `main` or `staging`. Each
lane is its own job on its own runner, in parallel, with the pnpm store cached
(`.github/actions/setup`). A newer push to a PR cancels the older run.

| Job | What it runs | Locally |
| --- | --- | --- |
| `lint` | oxlint, then React Doctor on PRs (new error-level issues only) | `pnpm lint`, `pnpm run doctor --blocking error --scope changed --base origin/<base>` |
| `typecheck` | content-collections output, `next typegen`, `tsc --noEmit` | `pnpm typecheck` |
| `unit tests` | Vitest (`tests/unit`) and the preview comment scripts (`node --test .github/scripts/*.test.mjs`) | `pnpm content && pnpm test` |
| `build` | `next build` through Turborepo (remote cache when `TURBO_TOKEN`/`TURBO_TEAM` are set), Next's `.next/cache` restored | `SKIP_ENV_VALIDATION=1 pnpm build` |
| `e2e` | Playwright smoke against `next start` on the build lane's output, desktop Chrome and a Pixel 7, in the Playwright image | `pnpm build && pnpm test:e2e` |
| `ci` | passes only when every lane above passed | |

Make `ci` the one required check in branch protection: a new lane only has to
be added to its `needs`.

The e2e smoke checks the homepage, a case study, the dock opening the chat
input, the archive and the 404 page, and fails any test that logs an uncaught
error or a `console.error` from the site (hydration mismatches included).
`E2E_BASE_URL=https://pr-<N>-website.<domain> pnpm test:e2e` runs the same
specs against a live preview without starting a server. A failed run uploads
the Playwright report and traces as the `playwright-report` artifact.

## Staging

- Dokploy app `website-staging`, branch `staging`, Dockerfile build, domain
  `staging.website.findmalek.engineer` (`certResolver: cloudflare`).
- Build args: `NEXT_PUBLIC_APP_URL=https://staging.website.findmalek.engineer`
  (canonical and `og:url` follow it) and `SITE_NOINDEX=1`.
- Runtime: `OBS_ENVIRONMENT=staging`. Browser errors are tagged `staging` from
  the hostname.
- Public DNS points that name at `tailnet.findmalek.engineer` (the box's
  Tailscale IP), so it is only reachable from the tailnet.

## PR previews

`.github/workflows/preview.yml` runs on every same-repo PR (opened, reopened,
synchronize, ready_for_review):

1. sets the sticky PR comment to **Building** for the pushed commit,
2. finds or creates the Dokploy project `website-previews` and the app
   `pr-<N>-website` with the domain `pr-<N>-website.<PREVIEW_DOMAIN>`,
3. points it at the PR branch, sets `NEXT_PUBLIC_APP_URL` to the preview URL
   and `SITE_NOINDEX=1`, deploys and waits for the build,
4. sets the comment to **Ready**, or **Failed** with Dokploy's error (secrets
   masked), and the GitHub deployment `preview-pr-<N>` to match,
5. `lighthouse` scores the live preview (mobile, one run) on `/` and the first
   page the PR touches (else `/projects/lodesong`) and writes the scores into
   the comment. Budgets live in `.github/lighthouserc.json`: accessibility and
   SEO under 95 fail the job, performance under 70 and best practices under
   90 only warn (the box is not a CDN). `is-crawlable` and `robots-txt` are
   skipped since previews are noindex on purpose. The full reports go to
   Lighthouse's temporary public storage (linked from the comment, kept 7
   days) and the `lighthouse` artifact.

The comment is one per PR, edited in place on every push, with the same
layout as the `vercel[bot]` comment it replaces:

```md
The latest updates on your projects. Learn more about [home lab previews](.../docs/deploy.md#pr-previews).

| Project | Deployment | Actions | Updated |
| :--- | :----- | :------ | :------ |
| [website](https://dokploy.../services/application/...) | ✅ [Ready](https://github.com/FindMalek/website/actions/runs/...) | [Preview](https://pr-318-website.preview.findmalek.engineer) | Dec 2, 2026 9:41am UTC |

<details><summary>Lighthouse and changed pages</summary> ... </details>
```

The status is 🔄 Building, ✅ Ready, ❌ Failed (with Dokploy's error below the
table), 🚫 Canceled (a newer push took over) or ⚪ Deleted (the PR closed), and
links to the workflow run. The Dokploy dashboard is never linked: the comment is
public.

Its state (status, commit, links, scores) is JSON in the leading HTML comment
`<!-- website-preview {...} -->` of the comment posted by `github-actions[bot]`
(a marker in anyone else's comment is ignored); each job reads it back, merges
its part and re-renders (`.github/scripts/preview-lib.mjs`). "What changed"
maps changed `data/{projects,work,blog}/*.mdx` files to their `href` and
`app/**/page.tsx` to their route. The home line drops a connection now and
then, so reads from Dokploy and GitHub retry network and 502/503/504 errors;
writes only retry when the connection never opened, so a retry can't queue a
second build.

`preview-cleanup.yml` deletes the app when the PR closes and sets the comment
to **Deleted**.

### Public previews

`*.preview.findmalek.engineer` resolves to the tailnet address
(`tailnet.findmalek.engineer`), so today previews open only on the tailnet and
the Lighthouse job reports "skipped" (a GitHub runner can't reach them).
The other homelab repos serve public previews from their own wildcard pointing
at the box: ceraghit `*.ceraghit.findmalek.engineer` and ritorno
`*.preview-ritorno.findmalek.engineer`, both CNAME `home.findmalek.engineer`.
To do the same here:

1. DNS, in the `findmalek.engineer` zone on Cloudflare:

   | Name | Type | Value | TTL |
   | --- | --- | --- | --- |
   | `*.preview-website` | `CNAME` | `home.findmalek.engineer` | 60 |

2. A wildcard cert, so each preview doesn't cost a Let's Encrypt order (the
   50 certs/week limit was hit on 2026-10-26). Add to
   `/etc/dokploy/traefik/dynamic/preview-wildcard.yml` on `the-keep`:

   ```yaml
       preview-website-wildcard-cert:
         rule: Host(`preview-website.findmalek.engineer`)
         entryPoints: [websecure]
         service: noop@internal
         tls:
           certResolver: vercel
           domains:
             - main: "*.preview-website.findmalek.engineer"
   ```

   The preview routers keep `certResolver: vercel` and reuse it.
3. Repo variable `PREVIEW_DOMAIN=preview-website.findmalek.engineer`. The next
   push to each open PR adds the new host to its app (the tailnet host stays).

Without step 3 nothing changes. Alternative that keeps previews private:
add `TS_OAUTH_CLIENT_ID`/`TS_OAUTH_CLIENT_SECRET` (a Tailscale OAuth client
allowed to tag `tag:ci`) and the Lighthouse job joins the tailnet first.

Repo settings the workflows read:

| Name | Kind | Value |
| --- | --- | --- |
| `DOKPLOY_URL` | variable | `https://dokploy.findmalek.engineer` |
| `DOKPLOY_TOKEN` | secret | Dokploy API key |
| `PREVIEW_DOMAIN` | variable, optional | defaults to `preview.findmalek.engineer` (tailnet only) |
| `PREVIEW_ENV` | secret, optional | extra `KEY=value` lines for previews |
| `TS_OAUTH_CLIENT_ID`, `TS_OAUTH_CLIENT_SECRET` | secrets, optional | Lighthouse reaches a tailnet-only preview |
| `TURBO_TOKEN` (secret), `TURBO_TEAM`, `TURBO_API` (variables) | optional | Turborepo remote cache for the build lane |

Without `DOKPLOY_URL`/`DOKPLOY_TOKEN` the preview job exits green with a note.

## Environment

`env.ts` validates the app's own variables; the music and observability ones
below are read from `process.env` directly. Every secret is optional and the
feature behind it degrades instead of failing the build or the container.

| Variable | When | Without it |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | build | defaults to `https://malek.engineer` |
| `NEXT_PUBLIC_LOGO_DEV_TOKEN` | build | stack logos don't load (text chips still render) |
| `NEXT_PUBLIC_UMAMI_URL`, `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | build | no analytics script |
| `SITE_NOINDEX` | build | `1` disallows all in `robots.txt` and sends `X-Robots-Tag: noindex` |
| `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_USER_ID` | runtime | music section is empty |
| `GITHUB_TOKEN` (`github_pat_`) | runtime | open source cards use the unauthenticated REST API (60 req/h) |
| `RESEND_API_KEY` (`re_`) | runtime | contact form reports the email as not sent |
| `AI_MODEL`, `AI_FALLBACK_MODEL` + `ANTHROPIC_API_KEY` / `GROQ_API_KEY` / `OPENAI_API_KEY` | runtime | `/api/chat` answers 503 when neither model has its key; with only `GROQ_API_KEY` it runs on the Groq fallback |
| `CHAT_RATE_LIMIT_BYPASS_TOKEN` | runtime | `pnpm eval:chat` against a deployed site hits the chat rate limit |
| `RXRESUME_API_KEY` | runtime | `/cv.pdf` redirects to the public Reactive Resume page |
| `GITHUB_CONTRIBUTIONS_API_URL` | runtime | uses the public contributions API |
| `NAVIDROME_URL`, `NAVIDROME_USER`, `NAVIDROME_PASSWORD`, `NAVIDROME_LISTENER` | runtime | no "listening now" pill or covers |
| `NEXT_PUBLIC_GLITCHTIP_DSN` | build | no browser error reports |
| `NEXT_PUBLIC_SW_KILL_SWITCH` | build | `1` replaces the service worker with one that removes itself (see below) |
| `GLITCHTIP_DSN`, `APP_RELEASE` | runtime | no server error reports / no release tag on them |
| `OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_EXPORTER_OTLP_HEADERS`, `OTEL_SERVICE_NAME` | runtime | no traces and no chat log (see docs/observability.md) |
| `OBS_ENVIRONMENT` | runtime | errors, traces and the chat log are tagged with `NODE_ENV`; only exactly `production` logs chats to `website_chat` |
| `OPENOBSERVE_CHAT_STREAM` | runtime | chat log stream is `website_chat` or `website_chat_preview` |
| `TRAVEL_STOPS` | runtime | `/travel` and the "Now in" pill use the started stops in `config/travel.ts` |

Build-time values are inlined by `next build`, so in Dokploy they go in
**Build args** as well as **Environment**. The homepage and `/travel` render
on every request (they show where I am today), so runtime values added later
show up without a rebuild.

`TRAVEL_STOPS` is a single-line JSON array of stops shaped like `TRAVEL` in
`config/travel.ts`, planned ones included. It stays out of the build args so
the itinerary never ends up in an image layer. Every page that shows a stop
reads it through `getLiveTravel()` in `lib/travel.ts`, which renders per
request: a prerendered or ISR copy would come from the build (no env, so the
committed list) or from an earlier day, and the header and `/travel` would
disagree.
Each stop appears on its start date in its own time zone, a stop's end date
only shows once it has passed, and only started stops are sent to the
browser. Keep the list in travel order and give each stop a `to`: more than a
week between one stop's `to` and the next `from` is a trip home, which is how
the site knows to show Monastir in between. Invalid JSON or a bad stop logs a warning (without the value) and
falls back to `config/travel.ts`.

`GITHUB_TOKEN` stays out of the build args on purpose: it is only needed at
runtime. The open source section caches its GitHub fetches for an hour, and if
GitHub rate limits one the cards show the hand-written PR counts until the
next fetch.

## Service worker

`app/sw.js/route.ts` serves `/sw.js`, registered by
`components/layout/service-worker.tsx` after the page loads (never on
localhost).

- Hashed `/_next/static` files: cache first, kept across deploys.
- Images: stale-while-revalidate.
- Pages: network first. The saved copy is used when the network fails, answers
  5xx, or takes longer than 1.5 s; a page never opened falls back to
  `/offline`.
- Every build is a new worker version, and activating it deletes the previous
  build's saved pages. A deploy therefore wipes offline copies until each page
  is opened again. That is on purpose: an old build's HTML never meets the new
  server.

**Kill switch.** If the worker misbehaves, build with
`NEXT_PUBLIC_SW_KILL_SWITCH=1` (Dokploy: Build args and Environment) and
deploy. Browsers pick up the new `/sw.js` on their next visit (it is served
`no-cache`); it deletes every cache and unregisters itself. The page also
unregisters any worker and deletes the worker's caches itself, because it
usually runs before the new `/sw.js` activates. The old worker still controls
that first page and may refill `static-v1` while it loads, so the caches are
fully gone from the second page load on. Remove the variable and redeploy to
turn it back on.

## Cutting malekgarahellal.com over from Vercel

Done on 2026-12-07, and superseded on 2026-12-30 when `malek.engineer` became
the canonical host. The zone is on Cloudflare DNS (`chelsea/olof.ns.cloudflare.com`). `home.findmalek.engineer`
is the box's public name: an A record kept current by the `keep-ddns` timer on
`the-keep` (the home IP is dynamic), which is why the records below point at
it by name instead of pinning the IP.

Order:

1. In Dokploy, on `website-production`, add the domains
   `malekgarahellal.com` and `www.malekgarahellal.com` (port 3000, HTTPS,
   certificate `custom`, resolver `cloudflare`). Traefik issues both certs over
   DNS-01 while Vercel still serves the site. Check with
   `curl -sI --resolve www.malekgarahellal.com:443:<home ip> https://www.malekgarahellal.com/api/health`
   from outside the LAN, or from `the-keep` with `127.0.0.1`.
   The canonical host is `www` (`config/site.ts`), so also add a Dokploy
   redirect (Advanced → Redirects, permanent): regex
   `^https?://malekgarahellal.com/(.*)` to `https://www.malekgarahellal.com/${1}`.
2. Point DNS at the box (Cloudflare → `malekgarahellal.com` → DNS, DNS only):

   | Name | Type | Value | TTL |
   | --- | --- | --- | --- |
   | `@` | `CNAME` (flattened) | `home.findmalek.engineer` | 300 |
   | `www` | `CNAME` | `home.findmalek.engineer` | 60 |

   Remove any existing explicit A/AAAA/CNAME records for those names first.
   Same for `website.findmalek.engineer` if it should resolve publicly:
   `website` CNAME `home.findmalek.engineer` in the `findmalek.engineer` zone
   (today the `*` wildcard sends it to the tailnet).
3. Wait for `dig +short www.malekgarahellal.com` to return the home IP, then
   check `https://www.malekgarahellal.com/api/health` and `/sitemap.xml`.
4. Before or with the flip, check `website-production`'s build arg
   `NEXT_PUBLIC_APP_URL` is `https://www.malekgarahellal.com` (or unset):
   `config/site.ts` builds canonical URLs, the sitemap and OG URLs from it,
   so `website.findmalek.engineer` there would make that the canonical host.
5. Disable Vercel git deploys (Project → Settings → Git → disconnect, or
   `git.deploymentEnabled: false`, already in `vercel.json` but only read once
   it reaches `main`) so pushes stop building on Vercel. Keep the
   Vercel project until the homelab has served traffic for a while.
