import { notFound } from "next/navigation"
import { allWorks } from "content-collections"

import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  renderCaseStudyOgImage,
} from "@/lib/og-image"

export const alt = "Work case study by Malek Gara-Hellal"
export const size = OG_IMAGE_SIZE
export const contentType = OG_IMAGE_CONTENT_TYPE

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

  return renderCaseStudyOgImage({
    eyebrow: work.position,
    title: work.company,
    description: work.overview,
    meta: `${work.startDate.replace(",", "")} – ${work.endDate.replace(",", "")}`,
  })
}
