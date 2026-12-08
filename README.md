<a href="https://www.malekgarahellal.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/banner-dark.png">
    <img alt="Malek Gara-Hellal, senior full-stack engineer in Monastir, Tunisia" src=".github/readme/banner-light.png" width="100%">
  </picture>
</a>

<p align="center">
  <a href="https://www.malekgarahellal.com">Website</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="https://www.malekgarahellal.com/#work">Work</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="https://www.malekgarahellal.com/blog">Writing</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="https://www.malekgarahellal.com/archive">Archive</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="mailto:hi@findmalek.com">hi@findmalek.com</a>
</p>

<br>

I build AI products and the systems underneath them: LLM pipelines with evals, search, and the interfaces people actually use. Right now I'm at [Jobflow](https://jobflow.de) (Berlin, remote), turning recruiter conversations into confirmed interviews.

This repo is the code behind [malekgarahellal.com](https://www.malekgarahellal.com). I care about the parts nobody screenshots, so they live here too: typed boundaries, a preview for every pull request, and the home lab that runs it all.

<br>

## Selected work

<a href="https://www.malekgarahellal.com/work/jobflow"><img src=".github/readme/work/jobflow.png" width="49%" alt="Jobflow: AI recruiting pipelines"></a>&nbsp;<a href="https://www.malekgarahellal.com/projects/ceraghit"><img src=".github/readme/work/ceraghit.png" width="49%" alt="Ceraghit: a ceramics studio's shop"></a>
<a href="https://www.malekgarahellal.com/projects/lodesong"><img src=".github/readme/work/lodesong.png" width="49%" alt="lodesong: a music player for my own server"></a>&nbsp;<a href="https://www.malekgarahellal.com/projects/ritorno"><img src=".github/readme/work/ritorno.png" width="49%" alt="Ritorno: guest loyalty for small hotels"></a>
<a href="https://www.malekgarahellal.com/projects/guesswork"><img src=".github/readme/work/guesswork.png" width="49%" alt="guesswork: shell suggestions ranked by a model"></a>&nbsp;<a href="https://www.malekgarahellal.com/projects/dukkani"><img src=".github/readme/work/dukkani.png" width="49%" alt="Dukkani: storefronts for Tunisian sellers"></a>

<sub>Each card is that page's own Open Graph image, rendered by the site.</sub>

<br>

## How it's built

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/stack-dark.png">
  <img alt="A pull request from a branch on this repo runs lint and build on GitHub Actions and gets its own preview app on the home lab. Fork pull requests get lint and build only. A push to main triggers a Dokploy webhook that builds production from the same Dockerfile. Both report to GlitchTip, OpenObserve and Umami." src=".github/readme/stack-light.png" width="100%">
</picture>

- **App.** Next.js 16 on the App Router, Tailwind v4, Geist and `motion`. Monochrome with one signal blue, light and dark.
- **Content.** Case studies, work and posts are MDX in [`data/`](data), loaded with content-collections. The CV is [`data/resume.json`](data/resume.json).
- **Chat.** The dock answers questions about my work through the AI SDK, the model picked by one env var. See [`docs/chatbot.md`](docs/chatbot.md).
- **Deploys.** Production and previews run on my home lab under Dokploy, built from the repo [`Dockerfile`](Dockerfile). Every pull request from a branch on this repo gets its own app and a sticky comment with the link. Pull requests from forks get CI only. See [`docs/deploy.md`](docs/deploy.md).
- **Observability.** Errors go to GlitchTip, traces to OpenObserve, page views to Umami. All self-hosted, all off until their env is set. See [`docs/observability.md`](docs/observability.md).

<br>

## Run it locally

Node 22 or newer, pnpm through Corepack. Node 25 and later no longer bundle Corepack, so install it first there.

```sh
git clone https://github.com/FindMalek/website.git
cd website
npm install -g corepack   # Node 25+ only
corepack enable
pnpm install
pnpm dev
```

It opens on [localhost:3000](http://localhost:3000). `NODE_ENV` is set by `next dev` and `next build`. Every other key in [`.env.example`](.env.example) is optional: without one, the feature behind it (now playing, the chat, the contact form) stays quiet instead of failing. The observability keys are in [`docs/observability.md`](docs/observability.md). Put only the keys you have in `.env.local`.

```sh
pnpm lint                          # oxlint
SKIP_ENV_VALIDATION=1 pnpm build   # production build, like CI
pnpm typecheck                     # generates content and route types, then tsc
pnpm test                          # unit tests, vitest
pnpm test:e2e                      # playwright smoke, after a build
```
