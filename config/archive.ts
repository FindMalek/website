export type ArchiveState =
  | "Live"
  | "Open source"
  | "Paused"
  | "Retired"
  | "Unfinished"

export interface ArchiveEntry {
  // Matches the project's `name` in data/projects.
  name: string
  year?: number
  state: ArchiveState
  line: string
}

// Everything that isn't in Selected work. Years are when each repo started.
export const ARCHIVE: ArchiveEntry[] = [
  {
    name: "Sonaraem",
    year: 2026,
    state: "Retired",
    line: "Synced a Spotify library, classified every track with an LLM and built mood playlists. Retired when its Spotify API access ended.",
  },
  {
    name: "keep-dashboard",
    year: 2026,
    state: "Open source",
    line: "A live dashboard for my one-box home lab: system, containers, uptime and jobs, refreshed every second.",
  },
  {
    name: "Zero Locker",
    year: 2025,
    state: "Retired",
    line: "A self-hosted password manager with AES-256-GCM at rest. I stopped working on it at the end of 2025.",
  },
  {
    name: "LeadInsight",
    year: 2025,
    state: "Paused",
    line: "Upload a CSV of leads, let a model sort and score them, and track the follow-ups.",
  },
  {
    name: "Undrstnd Developers",
    year: 2024,
    state: "Unfinished",
    line: "One place for AI API keys, usage and docs. It never shipped.",
  },
  {
    name: "Undrstnd Education",
    year: 2024,
    state: "Open source",
    line: "My university final project: students ask questions over their own course material, answered with RAG.",
  },
  {
    name: "FindPlate",
    year: 2024,
    state: "Open source",
    line: "One command generates a full-stack Turborepo plus the repo, project board, CI and PR previews around it.",
  },
  {
    name: "Photomater",
    year: 2023,
    state: "Open source",
    line: "A CLI that rewrites text layers across Photoshop files in bulk.",
  },
  {
    name: "FindMalek",
    year: 2023,
    state: "Open source",
    line: "The first two versions of this site, from 2023 on. Every version since was rebuilt on the same repo.",
  },
  {
    name: "Syncify",
    year: 2021,
    state: "Open source",
    line: "Downloads Spotify tracks, albums and playlists with full metadata and cover art.",
  },
  {
    name: "StageUp",
    state: "Open source",
    line: "Matches students with internships, with scrapers that kept the listings fresh.",
  },
]
