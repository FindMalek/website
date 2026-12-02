import { ARCHIVE } from "@/config/archive"
import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  renderOgCard,
} from "@/lib/og-image"

export const alt = "Archive of past projects by Malek Gara-Hellal"
export const size = OG_IMAGE_SIZE
export const contentType = OG_IMAGE_CONTENT_TYPE

export default function Image() {
  const years = ARCHIVE.flatMap((entry) => (entry.year ? [entry.year] : []))

  return renderOgCard({
    section: "archive",
    title: "Everything else",
    description:
      "Experiments, old products and things I stopped building. Kept because they're how I learned.",
    specs: [
      { label: "Entries", value: String(ARCHIVE.length) },
      { label: "Span", value: `${Math.min(...years)}-${Math.max(...years)}` },
    ],
  })
}
