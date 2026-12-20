import { siteConfig } from "@/config/site"

export const BOOK_A_CALL_URL = "https://cal.com/findmalek"
export const CV_URL = "/cv.pdf"

export const SOCIAL_LINKS = [
  { label: "X", href: siteConfig.links.twitter, handle: "@foundmalek" },
  {
    label: "LinkedIn",
    href: siteConfig.links.linkedin,
    handle: "in/findmalek",
  },
  { label: "GitHub", href: siteConfig.links.github, handle: "FindMalek" },
] as const
