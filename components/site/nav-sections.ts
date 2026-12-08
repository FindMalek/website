// The home page index. `paths` marks the entry on inner pages that belong to it.
export const NAV_SECTIONS = [
  { id: "work", label: "Case studies", paths: ["/work/", "/projects/"] },
  { id: "trajectory", label: "Experience", paths: [] },
  { id: "writing", label: "Writing", paths: ["/blog"] },
  { id: "open-source", label: "Open source", paths: [] },
  { id: "reading", label: "Reading", paths: [] },
] as const

export const ARCHIVE_PATH = "/archive"

export type NavSectionId = (typeof NAV_SECTIONS)[number]["id"]

export function sectionNumber(id: string) {
  const index = NAV_SECTIONS.findIndex((section) => section.id === id)
  return index === -1 ? null : String(index + 1).padStart(2, "0")
}
