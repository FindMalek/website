export interface CoverTone {
  base: string
  light: string
  dark: string
  // Dot grid colour: white on dark tones, black on light ones.
  ink: "white" | "black"
}

export interface SelectedWork {
  href: string
  title: string
  tagline: string
  meta: string
  description: string
  // One real screen on the project's own colour, framed like JobflowCover.
  // guesswork is a shell plugin, so its screen is the terminal from its demo.
  cover:
    | { kind: "jobflow" }
    | {
        kind: "phone"
        tone: CoverTone
        src: string
        alt: string
        width: number
        height: number
      }
    | { kind: "terminal"; tone: CoverTone }
}

export const SELECTED_WORK: SelectedWork[] = [
  {
    href: "/work/jobflow",
    title: "Jobflow",
    tagline: "AI recruiting pipelines",
    meta: "Jobflow GmbH, Berlin · 2024 to now",
    description:
      "The pipelines that turn recruiter conversations into confirmed interviews and tasks, with evals and tracing gating every model change.",
    cover: { kind: "jobflow" },
  },
  {
    href: "/projects/ceraghit",
    title: "Ceraghit",
    tagline: "A ceramics studio's shop",
    meta: "Freelance · Web, dashboard, API",
    description:
      "A storefront in French, English and Arabic, an owner dashboard made for a phone, and a preview environment for every pull request.",
    cover: {
      kind: "phone",
      tone: { base: "#c7b28c", light: "#e6d8bb", dark: "#8c7651", ink: "black" },
      src: "/project/ceraghit/cover-phone.webp",
      alt: "Ceraghit storefront home on a phone",
      width: 332,
      height: 700,
    },
  },
  {
    href: "/projects/lodesong",
    title: "lodesong",
    tagline: "A music player for my own server",
    meta: "Personal · Web, iOS, desktop",
    description:
      "Streams my library from my home lab: gapless playback, the next songs saved for offline, typo-tolerant search and a shortcut for everything.",
    cover: {
      kind: "phone",
      tone: { base: "#3a3a42", light: "#64646f", dark: "#1c1c21", ink: "white" },
      src: "/project/lodesong/demo-phone-album.webp",
      alt: "lodesong on a phone: an album playing",
      width: 780,
      height: 1688,
    },
  },
  {
    href: "/projects/ritorno",
    title: "Ritorno",
    tagline: "Guest loyalty for small hotels",
    meta: "Personal · Web, email",
    description:
      "A guest scans a code, says yes to WhatsApp or email, and the hotel hears about a bad stay the same day. Arabic right to left included.",
    cover: {
      kind: "phone",
      tone: { base: "#1f3f8c", light: "#3d62bf", dark: "#0f2257", ink: "white" },
      src: "/project/ritorno/cover-phone.webp",
      alt: "Ritorno sign up form a guest sees after scanning the code",
      width: 548,
      height: 1240,
    },
  },
  {
    href: "/projects/guesswork",
    title: "guesswork",
    tagline: "Shell suggestions ranked by a model",
    meta: "Open source · zsh plugin",
    description:
      "Type gst, get git status. Ranks your shell history by intent instead of by prefix, across four interchangeable model providers.",
    cover: {
      kind: "terminal",
      tone: { base: "#e8792a", light: "#f6a25e", dark: "#a94b0f", ink: "black" },
    },
  },
  {
    href: "/projects/dukkani",
    title: "Dukkani",
    tagline: "Storefronts for Tunisian sellers",
    meta: "Product · Web, Telegram",
    description:
      "A dashboard, a storefront and Telegram order alerts for merchants who sell through Instagram and Facebook.",
    cover: {
      kind: "phone",
      tone: { base: "#2c8256", light: "#4fae7c", dark: "#145233", ink: "white" },
      src: "/project/dukkani/storefront-en.webp",
      alt: "A Dukkani storefront on a phone",
      width: 780,
      height: 1688,
    },
  },
]
