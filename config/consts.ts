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

// Merged upstream PRs only, ordered by how substantial the work was. A repo
// with no listed PRs stays hidden until one lands.
export const CONTRIBUTIONS: Contribution[] = [
  {
    repo: "https://github.com/hamzaamry/hevier",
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
    ],
  },
  {
    // Databuddy went closed source in 2026, so the upstream repo and its PR
    // pages return 404. `repo` is my public fork and each PR links to its
    // commit there.
    repo: "https://github.com/FindMalek/Databuddy",
    archive: {
      note: "Closed source now. The work is kept in my fork.",
      post: "/blog/databuddy-what-i-built",
    },
    pullRequests: [
      {
        number: 680,
        title:
          "perf(rpc): batch goals bulkAnalytics ClickHouse queries for unfiltered goals",
        post: "/blog/databuddy-what-i-built#40-queries-for-one-dashboard",
        url: "https://github.com/FindMalek/Databuddy/commit/417c3e33b",
      },
      {
        number: 637,
        title: "feat(notifications): add Discord provider",
        post: "/blog/databuddy-what-i-built#a-discord-provider-and-the-6000-character-rule",
        url: "https://github.com/FindMalek/Databuddy/commit/febc699c6",
      },
      {
        number: 636,
        title:
          "fix(rpc): align funnel cache invalidation key and re-enable caching",
        post: "/blog/databuddy-what-i-built#the-funnel-cache-that-never-invalidated",
        url: "https://github.com/FindMalek/Databuddy/commit/39824f929",
      },
      {
        number: 988,
        title: "feat(rpc): type and gate alarm trigger conditions",
        post: "/blog/databuddy-what-i-built#alarms-that-could-never-fire",
        url: "https://github.com/FindMalek/Databuddy/commit/53b9f0179",
      },
      {
        number: 1086,
        title:
          "fix(auth): tolerate unreadable dashboard fingerprints at startup",
        post: "/blog/databuddy-what-i-built#dont-crash-the-api-because-a-proxy-sent-html",
        url: "https://github.com/FindMalek/Databuddy/commit/9e7fa8dc3",
      },
    ],
  },
  {
    repo: "https://github.com/function03-labs/WalletLabels",
    pullRequests: [
      { number: 15, title: "Refactor to NextJS 14" },
      { number: 22, title: "Feat/pricing" },
      { number: 20, title: "Feat/submission" },
      { number: 19, title: "Chore/secure api" },
    ],
  },
  {
    // PRs are disabled on the repo now and #39 returns 404, so it links to the
    // commit that landed on main.
    repo: "https://github.com/midday-ai/midday",
    pullRequests: [
      {
        number: 39,
        title: "Typesafe theme-switch",
        url: "https://github.com/midday-ai/midday/commit/a65d642b65d4a743552f77e89b808612794c1ab4",
      },
    ],
  },
  {
    repo: "https://github.com/withtally/tally-zero",
    pullRequests: [{ number: 8, title: "Complete Refactor of Tally Zero" }],
  },
  {
    repo: "https://github.com/function03-labs/uniswaphooks",
    pullRequests: [
      { number: 1, title: "Add user dashboard for admin and users" },
    ],
  },
  {
    repo: "https://github.com/magicuidesign/magicui",
    pullRequests: [
      { number: 422, title: "Chore/dns" },
      { number: 394, title: "style: added Undrstnd Labs in showcase" },
    ],
  },
  {
    repo: "https://github.com/unixorn/awesome-zsh-plugins",
    pullRequests: [{ number: 2279, title: "Add guesswork" }],
  },
  {
    // Open, not merged yet: https://github.com/zed-industries/zed/pull/64956
    repo: "https://github.com/zed-industries/zed",
    pullRequests: [],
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
