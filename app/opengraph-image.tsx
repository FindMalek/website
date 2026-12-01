import { siteConfig } from "@/config/site"
import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  renderOgCard,
} from "@/lib/og-image"

export const alt = siteConfig.name
export const size = OG_IMAGE_SIZE
export const contentType = OG_IMAGE_CONTENT_TYPE

export default function Image() {
  return renderOgCard({
    section: "index",
    stamp: String(new Date().getUTCFullYear()),
    title: siteConfig.author.name,
    description:
      "Senior full-stack engineer building AI products: LLM pipelines with evals at Jobflow, and products like Ceraghit, lodesong and Ritorno.",
    specs: [
      { label: "Based", value: "Monastir, Tunisia" },
      { label: "Focus", value: "AI products, evals" },
      { label: "Now", value: "Jobflow" },
    ],
  })
}
