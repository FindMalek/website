# Deploy

The site runs on the homelab (`the-keep`) under Dokploy, built from the repo
`Dockerfile` (Next.js `output: "standalone"`, Node 24 alpine, non-root, port
3000, `HEALTHCHECK` on `/api/health`). Vercel stops being the host after the DNS cutover.

## Production

- Dokploy project `website`, application `website-production`.
- Source: `https://github.com/FindMalek/website.git`, branch `main`, Dockerfile build.
- Auto deploy: a GitHub `push` webhook on the repo calls
  `https://dokploy.findmalek.engineer/api/deploy/<refreshToken>`; Dokploy
  only builds when the pushed branch is `main`.
- Domains: `website.findmalek.engineer` today, `malekgarahellal.com` and
  `www.malekgarahellal.com` after the cutover below. All use
  `certResolver: vercel` (DNS-01 through Vercel DNS), so a cert exists
  before DNS points at the box.
- Env and build args live in the Dokploy app (Environment tab). Nothing secret
  is in the repo.

## Staging

- Dokploy app `website-staging`, branch `staging`, Dockerfile build, domain
  `staging.website.findmalek.engineer` (`certResolver: vercel`).
- Build args: `NEXT_PUBLIC_APP_URL=https://staging.website.findmalek.engineer`
  (canonical and `og:url` follow it) and `SITE_NOINDEX=1`.
- Runtime: `OBS_ENVIRONMENT=staging`. Browser errors are tagged `staging` from
  the hostname.
- Public DNS for that name still falls through to the Vercel wildcard, so it
  is not reachable from outside until a record points it at the box.

## PR previews

`.github/workflows/preview.yml` runs on every same-repo PR (opened, reopened,
synchronize, ready_for_review):

1. finds or creates the Dokploy project `website-previews`,
2. finds or creates the app `pr-<N>-website` with the domain
   `pr-<N>-website.preview.findmalek.engineer` (covered by the
   `*.preview.findmalek.engineer` wildcard cert, nothing new is issued),
3. points it at the PR branch, sets `NEXT_PUBLIC_APP_URL` to the preview URL
   and `SITE_NOINDEX=1`, deploys and waits for the build,
4. upserts one sticky PR comment and a GitHub deployment `preview-pr-<N>`.

`preview-cleanup.yml` deletes the app when the PR closes.

`*.preview.findmalek.engineer` resolves to the tailnet address, so previews
open only on the tailnet. To make them public, add a public wildcard (e.g.
`*.preview-website` CNAME `home.findmalek.engineer`) and set the repo
variable `PREVIEW_DOMAIN=preview-website.findmalek.engineer`; those hosts then
need a cert of their own (switch the domain to `letsencrypt` or add a
wildcard router like `preview-wildcard.yml`).

Repo settings the workflows read:

| Name | Kind | Value |
| --- | --- | --- |
| `DOKPLOY_URL` | variable | `https://dokploy.findmalek.engineer` |
| `DOKPLOY_TOKEN` | secret | Dokploy API key |
| `PREVIEW_DOMAIN` | variable, optional | defaults to `preview.findmalek.engineer` |
| `PREVIEW_ENV` | secret, optional | extra `KEY=value` lines for previews |

Without `DOKPLOY_URL`/`DOKPLOY_TOKEN` the job exits green with a note.

## Environment

`env.ts` validates the app's own variables; the music and observability ones
below are read from `process.env` directly. Every secret is optional and the
feature behind it degrades instead of failing the build or the container.

| Variable | When | Without it |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | build | defaults to `https://www.malekgarahellal.com` |
| `NEXT_PUBLIC_LOGO_DEV_TOKEN` | build | stack logos don't load (text chips still render) |
| `NEXT_PUBLIC_UMAMI_URL`, `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | build | no analytics script |
| `SITE_NOINDEX` | build | `1` disallows all in `robots.txt` and sends `X-Robots-Tag: noindex` |
| `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_USER_ID` | runtime | music section is empty |
| `GITHUB_TOKEN` (`github_pat_`) | runtime | open source cards use the unauthenticated REST API (60 req/h) |
| `RESEND_API_KEY` (`re_`) | runtime | contact form reports the email as not sent |
| `AI_MODEL` + `ANTHROPIC_API_KEY` / `GROQ_API_KEY` / `OPENAI_API_KEY` | runtime | `/api/chat` answers 503 |
| `RXRESUME_API_KEY` | runtime | `/cv.pdf` redirects to the public Reactive Resume page |
| `GITHUB_CONTRIBUTIONS_API_URL` | runtime | uses the public contributions API |
| `NAVIDROME_URL`, `NAVIDROME_USER`, `NAVIDROME_PASSWORD`, `NAVIDROME_LISTENER` | runtime | no "listening now" pill or covers |
| `NEXT_PUBLIC_GLITCHTIP_DSN` | build | no browser error reports |
| `NEXT_PUBLIC_SW_KILL_SWITCH` | build | `1` replaces the service worker with one that removes itself (see below) |
| `GLITCHTIP_DSN`, `APP_RELEASE` | runtime | no server error reports / no release tag on them |
| `OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_EXPORTER_OTLP_HEADERS`, `OTEL_SERVICE_NAME` | runtime | no traces |
| `OBS_ENVIRONMENT` | runtime | errors and traces are tagged with `NODE_ENV` |

Build-time values are inlined by `next build`, so in Dokploy they go in
**Build args** as well as **Environment**. The homepage is prerendered and
revalidates every hour, so runtime secrets added later show up without a
rebuild.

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

The zone is on Vercel DNS (`ns1/ns2.vercel-dns.com`). `home.findmalek.engineer`
is the box's public name: an A record kept current by the `keep-ddns` timer on
`the-keep` (the home IP is dynamic), which is why the records below point at
it by name instead of pinning the IP.

Order:

1. In Dokploy, on `website-production`, add the domains
   `malekgarahellal.com` and `www.malekgarahellal.com` (port 3000, HTTPS,
   certificate `custom`, resolver `vercel`). Traefik issues both certs over
   DNS-01 while Vercel still serves the site. Check with
   `curl -sI --resolve www.malekgarahellal.com:443:<home ip> https://www.malekgarahellal.com/api/health`
   from outside the LAN, or from `the-keep` with `127.0.0.1`.
   The canonical host is `www` (`config/site.ts`), so also add a Dokploy
   redirect (Advanced → Redirects, permanent): regex
   `^https?://malekgarahellal.com/(.*)` to `https://www.malekgarahellal.com/${1}`.
2. Flip DNS at Vercel (Domains → `malekgarahellal.com` → DNS records):

   | Name | Type | Value | TTL |
   | --- | --- | --- | --- |
   | (apex, empty name) | `ALIAS` | `home.findmalek.engineer` | 60 |
   | `www` | `CNAME` | `home.findmalek.engineer` | 60 |

   Remove any existing explicit A/AAAA/CNAME records for those names first. If
   the domain is still attached to the Vercel project, Vercel keeps answering
   with its own defaults: remove it from the project's Domains settings (not
   from the account) so the records above win.
   Same for `website.findmalek.engineer` if it should resolve publicly:
   `website` CNAME `home.findmalek.engineer` in the `findmalek.engineer` zone
   (today it falls through to the Vercel wildcard).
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
