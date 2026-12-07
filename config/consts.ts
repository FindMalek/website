import type { CardData, Client, Contribution, FeatureOption } from "@/types"

export const PAGES = {
  HOME: {
    path: "/",
    label: "Malek.",
    name: "Home",
    text: "Start over again?",
  },
  ABOUT: {
    path: "/about",
    label: "About Me.",
    name: "About",
    text: "Learn more about me",
  },
  WORK: {
    path: "/work",
    label: "Work.",
    name: "Work",
    text: "Have a look at my work",
  },
  EDUCATION: {
    path: "/education",
    label: "Education.",
    name: "Education",
    text: "See my academic background",
  },
  PROJECTS: {
    path: "/projects",
    label: "Projects.",
    name: "Projects",
    text: "Check out my projects",
  },
  STACK: {
    path: "/stack",
    label: "Stack.",
    name: "Stack",
    text: "Explore my tech stack",
  },
  BLOG: {
    path: "/blog",
    label: "Blog.",
    name: "Blog",
    text: "Read what I've been writing",
  },
  CONTACT: {
    path: "/contact",
    label: "Contact Me.",
    name: "Contact",
    text: "Get in touch with me",
  },
  NOT_FOUND: {
    path: "*",
    label: "404 Not Found.",
    name: "404",
    text: "Return to home",
  },
} as const

export const NAV_ITEMS = {
  ABOUT: { ...PAGES.ABOUT, path: "/#about" },
  WORK: { ...PAGES.WORK, path: "/#work" },
  PROJECTS: { ...PAGES.PROJECTS, path: "/#projects" },
  STACK: { ...PAGES.STACK, path: "/#stack" },
  // CONTACT intentionally omitted: contact is no longer a nav destination,
  // it becomes the floating chat trigger once that ships.
} as const

export type PagePath = (typeof PAGES)[keyof typeof PAGES]["path"]
export type PageLabel = (typeof PAGES)[keyof typeof PAGES]["label"]

// Reactive Resume public-sharing identifiers -- the resume must be marked
// public with this exact slug in the RxResume account itself (a manual,
// account-side step; nothing here can set it). See lib/get-resume-data.ts.
export const RESUME_USERNAME = "findmalek"
export const RESUME_SLUG = "findmalek-resume"

export const CERTIFICATES = [
  {
    id: "hackerrank-problem-solving-basic",
    title: "Problem Solving (Basic)",
    issuer: "HackerRank",
    date: "January 2023",
    image: "/certificates/hackerrank-problem-solving-basic.jpg",
  },
  {
    id: "hackerrank-python-basic",
    title: "Python (Basic)",
    issuer: "HackerRank",
    date: "January 2023",
    image: "/certificates/hackerrank-python-basic.jpg",
  },
] as const

export const BOOKS = [
  {
    id: "1",
    link: "https://www.goodreads.com/book/show/40121378-atomic-habits",
    image: "/books/atomic-habit.jpg",
    title: "Atomic Habits",
    author: "James Clear",
  },
  {
    id: "2",
    link: "https://www.goodreads.com/book/show/1303.The_48_Laws_of_Power",
    image: "/books/the-48-laws-of-power.jpg",
    title: "The 48 Laws of Power",
    author: "Robert Greene",
  },
  {
    id: "3",
    link: "https://www.goodreads.com/book/show/118700.The_Brothers_Karamazov",
    image: "/books/the-brothers-karamazov.jpg",
    title: "The Brothers Karamazov",
    author: "Fyodor Dostoevsky",
  },
  {
    id: "4",
    link: "https://www.goodreads.com/book/show/4069.Man_s_Search_for_Meaning",
    image: "/books/mans-search-for-meaning.jpg",
    title: "Man's Search for Meaning",
    author: "Viktor Frankl",
  },
  {
    id: "5",
    link: "https://www.goodreads.com/book/show/7144.Crime_and_Punishment",
    image: "/books/crime-and-punishment.jpg",
    title: "Crime and Punishment",
    author: "Fyodor Dostoevsky",
  },
  {
    id: "6",
    link: "https://www.goodreads.com/book/show/28862.The_Prince",
    image: "/books/the-prince.jpg",
    title: "The Prince",
    author: "Niccolò Machiavelli",
  },
]

export const CLIENTS: Client[] = [
  {
    name: "Real Reach",
    logo: "/clients/real-reach.png",
  },
  {
    name: "Thryve",
    logo: "/clients/thryve.png",
  },
  {
    name: "Kachouri",
    href: "https://www.kachouri-getraenke-service.de",
    logo: "/clients/kachouri.svg",
  },
  {
    name: "Sa7abox",
    href: "https://www.sa7abox.com",
    logo: "/clients/sa7abox.svg",
  },
]

// Manually curated display order for the top of the /projects grid --
// listed projects are pinned in this exact order (matched by `name`),
// everything else falls back to the existing status-then-id sort. See
// sortProjectsByStatus() in lib/utils.ts.
export const FEATURED_PROJECT_ORDER = [
  "Sonaraem",
  "Dukkani",
  "Zero Locker",
  "guesswork",
  "lodesong",
  "keep-dashboard",
  "Syncify",
]

export const REPOSITORIES = [
  "https://github.com/findmalek/website",
  "https://github.com/FindMalek/dukkani",
  "https://github.com/FindMalek/zero-locker",
  "https://github.com/FindMalek/sonaraem",
  "https://github.com/FindMalek/muslim-fasting",
  "https://github.com/FindMalek/findauth",
  "https://github.com/FindMalek/syncify",
  "https://github.com/FindMalek/Photomater",
]

export const GITHUB_HANDLE = "FindMalek"

// Upstream PRs outside my account and work orgs. Featured repos show as cards
// in this order, the rest fold into a short list. Closed-unmerged PRs stay out.
export const CONTRIBUTIONS: Contribution[] = [
  {
    // The repo's PR history was reset, so PR #39 is gone; the commit remains.
    repo: "https://github.com/midday-ai/midday",
    href: "https://github.com/midday-ai/midday/commits?author=FindMalek",
    featured: true,
    pullRequests: [
      {
        number: 39,
        title: "Typesafe theme-switch",
        url: "https://github.com/midday-ai/midday/commit/a65d642b6",
      },
    ],
  },
  {
    // Databuddy went closed source in 2026, so the upstream repo and its PR
    // pages return 404. `repo` is my public fork and each PR links to its
    // commit there.
    repo: "https://github.com/FindMalek/Databuddy",
    featured: true,
    archive: {
      note: "Closed source now. The work is kept in my fork.",
      post: "/blog/databuddy-what-i-built",
    },
    pullRequests: [
      {
        number: 680,
        title:
          "perf(rpc): batch goals bulkAnalytics ClickHouse queries for unfiltered goals",
        post: "/blog/batching-clickhouse-queries-in-databuddy",
        url: "https://github.com/FindMalek/Databuddy/commit/417c3e33b",
      },
      {
        number: 637,
        title: "feat(notifications): add Discord provider",
        post: "/blog/a-discord-provider-for-databuddy-notifications",
        url: "https://github.com/FindMalek/Databuddy/commit/febc699c6",
      },
      {
        number: 636,
        title:
          "fix(rpc): align funnel cache invalidation key and re-enable caching",
        post: "/blog/the-funnel-cache-that-never-invalidated",
        url: "https://github.com/FindMalek/Databuddy/commit/39824f929",
      },
      {
        number: 988,
        title: "feat(rpc): type and gate alarm trigger conditions",
        post: "/blog/databuddy-typed-alarm-triggers",
        url: "https://github.com/FindMalek/Databuddy/commit/53b9f0179",
      },
      {
        number: 1086,
        title:
          "fix(auth): tolerate unreadable dashboard fingerprints at startup",
        post: "/blog/tolerating-unreadable-dashboard-fingerprints",
        url: "https://github.com/FindMalek/Databuddy/commit/9e7fa8dc3",
      },
    ],
  },
  {
    repo: "https://github.com/magicuidesign/magicui",
    featured: true,
    pullRequests: [
      { number: 422, title: "Chore/dns" },
      { number: 394, title: "style: added Undrstnd Labs in showcase" },
    ],
  },
  {
    repo: "https://github.com/withtally/tally-zero",
    featured: true,
    pullRequests: [{ number: 8, title: "Complete Refactor of Tally Zero" }],
  },
  {
    repo: "https://github.com/unixorn/awesome-zsh-plugins",
    featured: true,
    pullRequests: [{ number: 2279, title: "Add guesswork" }],
  },
  {
    repo: "https://github.com/hamzaamry/hevier",
    featured: true,
    pullRequests: [
      { number: 25, title: "chore(repo): move to pnpm and turborepo" },
      { number: 34, title: "fix(sync): swap restore safely" },
      { number: 30, title: "fix(sync): lock sync and restore" },
      { number: 29, title: "fix(sync): confirm pairing host" },
      { number: 33, title: "perf(stats): skip old sets" },
      { number: 20, title: "fix(db): make migrations atomic" },
      { number: 21, title: "fix(backup): recover interrupted commit" },
      { number: 24, title: "fix(import): handle lbs and bad rows" },
      { number: 23, title: "fix(records): exclude warm-up sets" },
      { number: 22, title: "fix(stats): guard chart scale NaN" },
      { number: 35, title: "ci(repo): add full pipeline", open: true },
      { number: 31, title: "feat(run): run logging and readiness", open: true },
      { number: 27, title: "feat(web): add landing page", open: true },
      {
        number: 26,
        title: "docs(repo): add roadmap and agent rules",
        open: true,
      },
    ],
  },
  {
    repo: "https://github.com/function03-labs/WalletLabels",
    featured: true,
    pullRequests: [
      { number: 15, title: "Refactor to NextJS 14" },
      { number: 22, title: "Feat/pricing" },
      { number: 20, title: "Feat/submission" },
      { number: 19, title: "Chore/secure api" },
      { number: 21, title: "chore: removed community labels" },
      { number: 18, title: "Fix/look up" },
      { number: 17, title: "chore: working rename & dynamic chain indicator" },
      { number: 2, title: "Refactor" },
    ],
  },
  {
    repo: "https://github.com/function03-labs/uniswaphooks",
    featured: true,
    pullRequests: [
      { number: 1, title: "Add user dashboard for admin and users" },
      { number: 11, title: "Chore/app struct" },
      { number: 8, title: ":lipstick: Updated: File Explorer." },
      { number: 7, title: ":recycle: Refactored: Fetching Categories." },
      { number: 6, title: "Dev" },
      { number: 5, title: ":bug: Fixed: About Pages." },
      { number: 4, title: ":sparkles: Feature: Added File Cleanings." },
      { number: 3, title: "Dev" },
    ],
  },
  {
    repo: "https://github.com/0xaaiden/uniswaphooks",
    pullRequests: [
      { number: 18, title: ":bug: Fixed: Not adding Resources & Hooks." },
      { number: 17, title: "Fixing Tools Forms." },
      {
        number: 16,
        title:
          "Enhanced Community Hub and Dashboard with Rich Text Editor, Typescript Refactor, and More",
      },
      {
        number: 15,
        title: "New Hooks, Category Addition, and Sitemap Update",
      },
      {
        number: 14,
        title:
          "Enhanced Security and Feature Updates in Response to Previous PR Feedback",
      },
      {
        number: 12,
        title:
          "Enhancements in Dashboard Datatable, Search Bar Visibility, and Initial Authentication Setup",
      },
      {
        number: 10,
        title: "Enhancements to Landing Page UI and Functionality",
      },
    ],
  },
  {
    repo: "https://github.com/function03-labs/docs-walletlabels",
    pullRequests: [
      { number: 9, title: "chore(order): re-ordered pages to api-ref" },
      { number: 8, title: "PR" },
      { number: 7, title: "PR" },
    ],
  },
  {
    repo: "https://github.com/0xaaiden/fn03-new-brand",
    pullRequests: [
      { number: 3, title: "Chore/merge" },
      { number: 1, title: "style: removed live sites and edited footer" },
    ],
  },
  {
    repo: "https://github.com/serkandyck/realtime-voice-assistant-groq",
    pullRequests: [{ number: 12, title: "fix: resolve '/api' fault" }],
  },
  {
    repo: "https://github.com/cookieclicker123/RAG",
    pullRequests: [{ number: 9, title: "unfied router tag fix" }],
  },
  {
    repo: "https://github.com/fleetdm/fleet",
    pullRequests: [
      { number: 57262, title: "add cap fleet-maintained app", open: true },
    ],
  },
  {
    repo: "https://github.com/opencoredev/asciicn",
    pullRequests: [
      {
        number: 1,
        title: "stagger live previews on the catalog page",
        open: true,
      },
    ],
  },
  {
    repo: "https://github.com/superloglabs/responder-oss",
    pullRequests: [
      {
        number: 485,
        title: "feat(worker): paginate repo file list",
        open: true,
      },
    ],
  },
  {
    repo: "https://github.com/k4m4/terminals-are-sexy",
    pullRequests: [{ number: 415, title: "Add guesswork", open: true }],
  },
  {
    repo: "https://github.com/jonnyoo/glance",
    pullRequests: [
      {
        number: 31,
        title: "docs: fix xcodeproj path in build instructions",
        open: true,
      },
    ],
  },
  {
    repo: "https://github.com/openstatusHQ/goat-stack",
    pullRequests: [{ number: 1, title: "feat: added 'vitest'", open: true }],
  },
]

export const LANGUAGES_COLORS = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  Ruby: "#701516",
  Java: "#b07219",
  "C#": "#178600",
  "C++": "#f34b7d",
  C: "#555555",
  Go: "#00ADD8",
  Rust: "#dea584",
  Swift: "#ffac45",
}

export const PRICING = {
  BASE_PRICES: {
    website: 100,
    ecommerce: 700,
    webapp: 1000,
    automation: 200,
    other: 800,
  },
  MULTIPLIERS: {
    complexity: {
      min: 0.8,
      max: 1.5,
      range: 0.7, // max - min
    },
    timeframe: {
      min: 0.9,
      max: 1.3,
      range: 0.4, // max - min
    },
  },
  CURRENCY: "USD",
  CALCULATION_DELAY: 1500,
}

export const FEATURE_OPTIONS: FeatureOption[] = [
  { id: "auth", label: "Authentication", value: 50 },
  { id: "payment", label: "Payment Processing", value: 80 },
  { id: "cms", label: "Content Management", value: 120 },
  { id: "ai", label: "AI Integration", value: 200 },
  { id: "responsive", label: "Responsive Design", value: 100 },
  { id: "seo", label: "SEO & OpenGraph Images", value: 50 },
  { id: "api", label: "API Integration", value: 70 },
  { id: "analytics", label: "Analytics Dashboard", value: 60 },
  { id: "multilingual", label: "Multilingual Support", value: 90 },
]

export const MAX_MESSAGES_ALLOWED = 20

// The server rejects a longer message, so the input stops here.
export const MAX_MESSAGE_LENGTH = 2000

// The home page sections the chat is told about, in page order.
export const HOME_SECTION_IDS = [
  "intro",
  "work",
  "trajectory",
  "writing",
  "open-source",
] as const

export const CHAT_GREETING_ID = "welcome-message"

export const CHAT_GREETING =
  "Hey, I'm Malek. Ask me about my work, my projects, or what it'd take to build yours. I can also grab a time on my calendar or send you my CV."

// From the eval set, so each one has a checked answer.
export const CHAT_SUGGESTIONS = [
  "What do you do at Jobflow?",
  "What have you shipped with LLMs?",
  "What's your stack?",
  "What's your biggest project?",
]

export const OVERVIEW_CARDS: CardData[] = [
  {
    id: 1,
    type: "image",
    imageUrl: "/about/author.png",
    backgroundColor: "#1a1a1a",
    textColor: "#ffffff",
    story:
      "I trained this on hundreds of my own photos, and it still can't fake the tired look I actually had that week.",
  },
  {
    id: 3,
    type: "image",
    imageUrl: "/author.jpg",
    backgroundColor: "#2d4a22",
    textColor: "#ffffff",
    story:
      "That ferry ride to Üsküdar is still the calmest twenty minutes I've had all year.",
  },
  {
    id: 4,
    type: "image",
    imageUrl: "/about/jbal-rsas-summit.jpg",
    backgroundColor: "#3a2a1a",
    textColor: "#ffffff",
    story:
      "795 meters up Jbal Rsas, legs completely done, and genuinely one of the happiest moments I've had all year.",
  },
  {
    id: 5,
    type: "image",
    imageUrl: "/about/cappadocia-balloon-jobflow.jpg",
    backgroundColor: "#5c2a1a",
    textColor: "#ffffff",
    story:
      "Sunrise over Cappadocia, sun right in my eyes, up in a balloon with the Jobflow team — hard to beat a morning like that.",
    storyLink: { label: "Jobflow", href: "https://jobflow.de" },
  },
  {
    id: 6,
    type: "image",
    imageUrl: "/about/vanille-cat.jpg",
    backgroundColor: "#4a3f2d",
    textColor: "#ffffff",
    story:
      "Vanille only tolerates being held for a photo or two before she's had enough — I'll take what I can get.",
  },
  {
    id: 7,
    type: "image",
    imageUrl: "/about/nevey-cat.jpg",
    backgroundColor: "#1f2d3a",
    textColor: "#ffffff",
    story:
      "Nevey is three, curious about literally everything on this table, and has zero concept of personal space.",
  },
]
