# SEO

What the site tells search engines and link previews, how to keep it right,
and what is left to do in Search Console.

## In place

- `app/robots.ts`: allow all in production. PR previews build with
  `SITE_NOINDEX=1`, which disallows everything and also sends
  `X-Robots-Tag: noindex, nofollow` (`next.config.ts`).
- `app/sitemap.ts`: home, archive, travel, every work and project case study, the
  blog index and every visible post. `lastModified` comes from content dates
  only: `updatedAt ?? publishedAt` in each MDX frontmatter, and the newest
  post for `/blog`. Home, archive and travel have no single content date, so
  they leave it out. The build time is never used: every deploy would tell Google
  that every page changed. Git dates aren't an option either, the Docker
  build has no `.git` (`.dockerignore`). If the sitemap throws, `next build` fails
  instead of shipping an empty one.
- Canonicals: `/`, `/archive`, `/travel`, `/blog`, every post, work and project page.
  The canonical host is `https://malek.engineer` (`config/site.ts`).
- Open Graph images per page: home, archive, travel, blog, posts, work, projects.
- JSON-LD, all through `components/app/json-ld.tsx` (escapes `<` so a
  string can't close the script tag):
  - `/`: `WebSite` + `ProfilePage` with a `Person` built in
    `lib/structured-data.ts` from `config/site.ts` and `data/resume.json`:
    name, job title, `worksFor` (current roles), `alumniOf` (education),
    address, image `/about/malek.jpg`, and `sameAs` (`siteConfig.sameAs`, the final
    GitHub, LinkedIn and X URLs, not the `go.findmalek.com` redirects).
  - `/work/[slug]` and `/projects/[slug]`: `Article` with headline,
    description, OG image, author and `datePublished` / `dateModified`.
  - `/blog/[slug]`: `BlogPosting`.

## Keeping dates honest

Work and project MDX files carry `publishedAt` and `updatedAt` as quoted
`"YYYY-MM-DD"` strings (required by the schema; a missing or unquoted date
fails the build). The values came from git: the commit
that added each file and the last commit that touched it. When you change a case study,
bump its `updatedAt`.

## Checking structured data

Paste a page's HTML into the Rich Results Test
(https://search.google.com/test/rich-results) or the Schema Markup Validator
(https://validator.schema.org). Work, project and blog pages
have it in the built HTML under `.next/server/app/` after `pnpm build`. `/`
renders per request, so view the source of the running page.

`worksFor` keeps the roles whose `period` in `data/resume.json` ends in
`Present`. `tests/unit/structured-data.test.ts` names the
current roles, so update it when a job starts or ends.

## Search Console

1. Add a Domain property for `malek.engineer` (DNS TXT record on Cloudflare)
   and submit `https://malek.engineer/sitemap.xml`.
2. In the old properties (`malekgarahellal.com`, `findmalek.com`), use Change
   of Address to `malek.engineer`. Both redirect with a 301 and keep the path.
3. A week later, check Pages and Enhancements (Profile page) for errors.
