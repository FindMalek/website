import { basename } from "node:path"

import { notFound } from "next/navigation"
import { allProjects } from "content-collections"

import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  renderOgCard,
  yearOf,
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

  const specs = [
    project.role && { label: "Role", value: project.role },
    project.platform && { label: "Platform", value: project.platform },
    { label: "Stack", value: project.tags?.slice(0, 2).join(", ") || "-" },
  ].filter((spec) => !!spec)

  return renderOgCard({
    section: "project",
    stamp: yearOf(project.timeline, project.endDate, project.startDate),
    title: project.name,
    description: project.overview,
    specs,
    imagePath: project.image,
    imageCaption: basename(project.image),
  })
}
