export interface SelectedWork {
  href: string
  title: string
  tagline: string
  meta: string
  description: string
  // Screenshots sit on a soft frame; Jobflow is client work with no public
  // screens, so it gets a drawn diagram instead.
  image?: { src: string; alt: string }
  visual?: "pipeline" | "jobflow"
}

export const SELECTED_WORK: SelectedWork[] = [
  {
    href: "/work/jobflow",
    title: "Jobflow",
    tagline: "AI recruiting pipelines",
    meta: "Jobflow GmbH, Berlin · 2024 to now",
    description:
      "The pipelines that turn recruiter conversations into confirmed interviews and tasks, with evals and tracing gating every model change.",
    visual: "jobflow",
  },
  {
    href: "/projects/ceraghit",
    title: "Ceraghit",
    tagline: "A ceramics studio's shop",
    meta: "Freelance · Web, dashboard, API",
    description:
      "A storefront in French, English and Arabic, an owner dashboard made for a phone, and a preview environment for every pull request.",
    image: {
      src: "/project/ceraghit/phones.webp",
      alt: "Ceraghit storefront on two phones",
    },
  },
  {
    href: "/projects/lodesong",
    title: "lodesong",
    tagline: "A music player for my own server",
    meta: "Personal · Web, iOS, desktop",
    description:
      "Streams my library from my home lab: gapless playback, the next songs saved for offline, typo-tolerant search and a shortcut for everything.",
    image: {
      src: "/project/lodesong/demo-home.webp",
      alt: "lodesong home screen with albums and the player",
    },
  },
  {
    href: "/projects/ritorno",
    title: "Ritorno",
    tagline: "Guest loyalty for small hotels",
    meta: "Personal · Web, email",
    description:
      "A guest scans a code, says yes to WhatsApp or email, and the hotel hears about a bad stay the same day. Arabic right to left included.",
    image: {
      src: "/project/ritorno/dashboard-home.webp",
      alt: "Ritorno dashboard home",
    },
  },
  {
    href: "/projects/guesswork",
    title: "guesswork",
    tagline: "Shell suggestions ranked by a model",
    meta: "Open source · zsh plugin",
    description:
      "Type gst, get git status. Ranks your shell history by intent instead of by prefix, across four interchangeable model providers.",
    image: {
      src: "/project/guesswork.png",
      alt: "guesswork landing page with its terminal playground",
    },
  },
  {
    href: "/projects/dukkani",
    title: "Dukkani",
    tagline: "Storefronts for Tunisian sellers",
    meta: "Product · Web, Telegram",
    description:
      "A dashboard, a storefront and Telegram order alerts for merchants who sell through Instagram and Facebook.",
    image: {
      src: "/project/dukkani.png",
      alt: "Dukkani storefront and dashboard",
    },
  },
]
