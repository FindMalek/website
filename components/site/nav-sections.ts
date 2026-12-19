// The home page index. `paths` marks the entry on inner pages that belong to it.
export const NAV_SECTIONS = [
  { id: "work", label: "Work", paths: ["/work/", "/projects/", "/archive"] },
  { id: "trajectory", label: "Experience", paths: [] },
  { id: "writing", label: "Writing", paths: ["/blog"] },
] as const

export type NavSectionId = (typeof NAV_SECTIONS)[number]["id"]
