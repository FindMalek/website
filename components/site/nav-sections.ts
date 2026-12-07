export const NAV_SECTIONS = [
  { id: "intro", label: "Intro" },
  { id: "work", label: "Work" },
  { id: "trajectory", label: "Experience" },
  { id: "writing", label: "Writing" },
] as const

export type NavSectionId = (typeof NAV_SECTIONS)[number]["id"]
