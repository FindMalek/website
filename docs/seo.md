# SEO

What the site tells search engines and link previews, how to keep it right,
and what to do after the domain moves to the homelab.

## In place

- `app/robots.ts`: allow all in production. PR previews build with
  `SITE_NOINDEX=1`, which disallows everything and also sends
  `X-Robots-Tag: noindex, nofollow` (`next.config.ts`).
- `app/sitemap.ts`: home, archive, every work and project case study, the
  blog index and every visible post. `lastModified` comes from content dates
  only: `updatedAt ?? publishedAt` in each MDX frontmatter, and the newest
  post for `/blog`. Home and archive have no single content date, so they
  leave it out. The build time is never used: every deploy would tell Google
  that every page changed. Git dates aren't an option either, the Docker
  build has no `.git` (`.dockerignore`). If the sitemap throws, it logs and
  rethrows, so `next build` fails instead of shipping an empty sitemap.
- Canonicals: `/`, `/archive`, `/blog`, every post, work and project page.
  The canonical host is `https://www.malekgarahellal.com` (`config/site.ts`).
- Open Graph images per page: home, archive, blog, posts, work, projects.
- JSON-LD, all through `components/app/json-ld.tsx` (escapes `<` so a
  string can't close the script tag):
  - `/`: `WebSite` + `ProfilePage` with a `Person` built in
    `lib/structured-data.ts` from `config/site.ts` and `data/resume.json`:
    name, job title, `worksFor` (current roles), `alumniOf` (education),
    address, image `/author.jpg`, and `sameAs` (`siteConfig.sameAs`, the final
    GitHub, LinkedIn and X URLs, not the `go.findmalek.com` redirects).
  - `/work/[slug]` and `/projects/[slug]`: `Article` with headline,
    description, OG image, author and `datePublished` / `dateModified`.
  - `/blog/[slug]`: `BlogPosting`.

## Keeping dates honest

Work and project MDX files carry `publishedAt` and `updatedAt` as quoted
`"YYYY-MM-DD"` strings (required by the schema; a missing or unquoted date
fails the build). The first values came from git: the commit that added each file and
the last commit that touched it, so some are bulk commits (2025-04-19 is a
site rebuild, 2026-10-19 added code links). When you change a case study,
bump its `updatedAt`.

## Checking structured data

Paste a page's HTML into the Rich Results Test
(https://search.google.com/test/rich-results) or the Schema Markup Validator
(https://validator.schema.org). Locally, the JSON-LD is in the built HTML
under `.next/server/app/` after `pnpm build`.

`worksFor` keeps the roles whose `period` in `data/resume.json` ends in
`Present`. `lib/structured-data.test.ts` fails if a current role stops
matching. Run it the same way as the chat tests in `docs/chatbot.md`:

```sh
pnpm exec esbuild lib/structured-data.test.ts --bundle --platform=node --outdir=.next/sd-test
node --test .next/sd-test/*.js
```

## Scores

Lighthouse 12.8, headless Chrome, production build on localhost, median of
three runs per page. Mobile is the default Moto G Power emulation with
simulated slow 4G; desktop is `--preset=desktop`.

| Page                                | Mobile perf | Desktop perf | SEO | Accessibility |
| ----------------------------------- | ----------- | ------------ | --- | ------------- |
| `/`                                 | 97          | 99           | 100 | 100           |
| `/work/jobflow`                     | 88          | 99           | 100 | 100           |
| `/projects/lodesong`                | 83          | 99           | 100 | 97            |
| `/blog`                             | 95          | 100          | 100 | 100           |
| `/blog/a-database-per-pull-request` | 85          | 99           | 100 | 96            |

What moved the mobile numbers:

- Reveal text stayed hidden until the reveal script's observer fired, then
  faded in over 0.7s, and Chrome only counted it as the LCP when the fade
  ended. Content in the first
  viewport now plays the same fade as a CSS animation from first paint, and
  the animation starts at opacity 0.01 because Chrome ignores text painted at
  exactly 0 (`components/site/reveal.tsx`, `styles/globals.css`).
- The case study gallery snapped 20px sideways on load on phones. That
  smooth scroll ended LCP measurement before anything counted, so
  `/projects/lodesong` and `/projects/ceraghit` had no LCP at all. The
  scroller now has a matching `scroll-padding`, so it starts at rest.
- Two client logos in the intro marquee were 1200px and 306px squares shown
  at 28px; they are 128px now.

What still costs the most on phones is JavaScript: about 600 KB before the
first paint on case studies, including the AI SDK and zod (~80 KB) that the
chat provider loads on every page. Loading the chat code only when the chat
opens is the next big win.

## After the DNS cutover

`docs/deploy.md` covers the cutover itself. Then:

1. Search Console: add a Domain property for `malekgarahellal.com` (DNS TXT
   record in the Vercel DNS zone). `findmalek.com` is already verified by
   TXT; `malekgarahellal.com` has no verification record today.
2. Submit `https://www.malekgarahellal.com/sitemap.xml` in that property.
   Production's sitemap still lists `www.findmalek.com` URLs until this
   redesign ships, so resubmit after the first homelab deploy.
3. In the `findmalek.com` property, open Pages → Indexed and export the list.
   For each URL, check the new host answers 200 or a permanent redirect:
   `curl -sI https://www.malekgarahellal.com<path>`. `/work`, `/projects`,
   `/stack`, `/about`, `/contact`, `/resume` and the renamed projects already
   redirect in `next.config.ts`; anything else that 404s needs a redirect
   there.
4. `www.findmalek.com` and `findmalek.com` redirect to
   `www.malekgarahellal.com` with a 307 today (Vercel). Make that a 308 or
   301 wherever `findmalek.com` is served after the move, and keep the path.
   Then use Search Console's Change of Address tool from `findmalek.com` to
   `malekgarahellal.com`.
5. Check a preview still says noindex:
   `curl -sI https://pr-<N>-website.preview.findmalek.engineer | grep -i x-robots`.
6. A week later, check Pages and Enhancements (Profile page) in Search
   Console for errors.
