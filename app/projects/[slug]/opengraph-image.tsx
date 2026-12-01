import { notFound } from "next/navigation"
import { allProjects } from "content-collections"

import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  renderCaseStudyOgImage,
} from "@/lib/og-image"

export const alt = "Project case study by Malek Gara-Hellal"
export const size = OG_IMAGE_SIZE
export const contentType = OG_IMAGE_CONTENT_TYPE

export function generateStaticParams() {
  return allProjects.map((project) => ({ slug: project.href.split("/").pop() }))
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const project = allProjects.find(
    (project) => project.href === `/projects/${slug}`
  )

  if (!project) {
    notFound()
  }

  return renderCaseStudyOgImage({
    eyebrow: project.tags?.slice(0, 3).join(" · ") || "Project",
    title: project.name,
    description: project.overview,
    imagePath: project.image,
  })
}
