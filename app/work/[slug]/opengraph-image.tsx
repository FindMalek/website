import { notFound } from "next/navigation"
import { allWorks } from "content-collections"

import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  renderOgCard,
  yearOf,
} from "@/lib/og-image"

export const alt = "Work case study by Malek Gara-Hellal"
export const size = OG_IMAGE_SIZE
export const contentType = OG_IMAGE_CONTENT_TYPE

// "December, 2025" -> "Dec 2025", "Present" -> "now".
function shortDate(date: string) {
  if (date === "Present") return "now"
  const [month, year] = date.split(",").map((part) => part.trim())
  return year ? `${month.slice(0, 3)} ${year}` : date
}

export function generateStaticParams() {
  return allWorks.map((work) => ({ slug: work.href.split("/").pop() }))
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const work = allWorks.find((work) => work.href === `/work/${slug}`)

  if (!work) {
    notFound()
  }

  const start = yearOf(work.startDate)
  const end = yearOf(work.endDate)

  return renderOgCard({
    section: "case study",
    stamp: start && end && start !== end ? `${start}-${end}` : end,
    title: work.company,
    description: work.overview,
    specs: [
      { label: "Role", value: work.role ?? work.position },
      {
        label: "Period",
        value: `${shortDate(work.startDate)} - ${shortDate(work.endDate)}`,
      },
      { label: "Based", value: work.location ?? work.place },
    ],
  })
}
