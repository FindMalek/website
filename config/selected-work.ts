export interface SelectedWork {
  href: string
  title: string
  tagline: string
  meta: string
  description: string
  // Drawn per project in components/site/covers, on one shared frame and grain.
  cover:
    | "jobflow"
    | "ceraghit"
    | "lodesong"
    | "ritorno"
    | "guesswork"
    | "dukkani"
}

export const SELECTED_WORK: SelectedWork[] = [
  {
    href: "/work/jobflow",
    title: "Jobflow",
    tagline: "AI recruiting pipelines",
    meta: "Jobflow GmbH, Berlin · 2024 to now",
    description:
      "The pipelines that turn recruiter conversations into confirmed interviews and tasks, with evals and tracing gating every model change.",
    cover: "jobflow",
  },
  {
    href: "/projects/ceraghit",
    title: "Ceraghit",
    tagline: "A ceramics studio's shop",
    meta: "Freelance · Web, dashboard, API",
    description:
      "A storefront in French, English and Arabic, an owner dashboard made for a phone, and a preview environment for every pull request.",
    cover: "ceraghit",
  },
  {
    href: "/projects/lodesong",
    title: "lodesong",
    tagline: "A music player for my own server",
    meta: "Personal · Web, iOS, desktop",
    description:
      "Streams my library from my home lab: gapless playback, the next songs saved for offline, typo-tolerant search and a shortcut for everything.",
    cover: "lodesong",
  },
  {
    href: "/projects/ritorno",
    title: "Ritorno",
    tagline: "Guest loyalty for small hotels",
    meta: "Personal · Web, email",
    description:
      "A guest scans a code, says yes to WhatsApp or email, and the hotel hears about a bad stay the same day. Arabic right to left included.",
    cover: "ritorno",
  },
  {
    href: "/projects/guesswork",
    title: "guesswork",
    tagline: "Shell suggestions ranked by a model",
    meta: "Open source · zsh plugin",
    description:
      "Type gst, get git status. Ranks your shell history by intent instead of by prefix, across four interchangeable model providers.",
    cover: "guesswork",
  },
  {
    href: "/projects/dukkani",
    title: "Dukkani",
    tagline: "Storefronts for Tunisian sellers",
    meta: "Product · Web, Telegram",
    description:
      "A dashboard, a storefront and Telegram order alerts for merchants who sell through Instagram and Facebook.",
    cover: "dukkani",
  },
]
