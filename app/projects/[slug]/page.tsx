import Link from "next/link"
import { notFound } from "next/navigation"
import { MDXContent } from "@content-collections/mdx/react"
import { allProjects } from "content-collections"
import { ArrowLeftIcon } from "lucide-react"

import { ARCHIVE } from "@/config/archive"

import { getArticleJsonLd } from "@/lib/structured-data"

import { ArticleContent } from "@/components/app/article-content"
import { JsonLd } from "@/components/app/json-ld"
import {
  CaseHeader,
  type CaseMeta,
} from "@/components/site/case-study/case-header"
import { CASE_MDX_COMPONENTS } from "@/components/site/case-study/case-mdx"
import { CaseNext } from "@/components/site/case-study/case-next"
import { CaseToc } from "@/components/site/case-study/case-toc"

interface ProjectPageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return allProjects.map((project) => ({
    slug: project.href.split("/").pop(),
  }))
}

export async function generateMetadata({ params }: ProjectPageProps) {
  const { slug } = await params
  const project = allProjects.find(
    (project) => project.href === `/projects/${slug}`
  )

  if (!project) {
    notFound()
  }

  return {
    title: project.name,
    description: project.overview,
    alternates: { canonical: project.href },
    openGraph: {
      type: "article",
      url: project.href,
      title: project.name,
      description: project.overview,
      siteName: "Malek Gara-Hellal",
    },
    twitter: {
      card: "summary_large_image",
      title: project.name,
      description: project.overview,
    },
  }
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params

  const project = allProjects.find(
    (project) => project.href === `/projects/${slug}`
  )

  if (!project) {
    notFound()
  }

  const archived = ARCHIVE.find((entry) => entry.name === project.name)

  const timeline =
    project.timeline ??
    (project.startDate
      ? `${project.startDate.replace(",", "")}${project.endDate ? ` to ${project.endDate.replace(",", "")}` : " to now"}`
      : undefined)

  const meta: CaseMeta[] = [
    archived && { label: "Status", value: archived.state },
    project.role && { label: "Role", value: project.role },
    timeline && { label: "Timeline", value: timeline },
    !timeline &&
      archived?.year && { label: "Started", value: String(archived.year) },
    project.platform && { label: "Platform", value: project.platform },
  ].filter((item): item is CaseMeta => Boolean(item))

  return (
    <article>
      <JsonLd
        data={getArticleJsonLd({
          href: project.href,
          headline: project.name,
          description: project.overview,
          publishedAt: project.publishedAt,
          updatedAt: project.updatedAt,
        })}
      />
      <CaseToc />
      <CaseHeader
        eyebrow={
          [
            project.headline && project.name,
            project.eyebrow ?? project.tags?.slice(0, 3).join(" · "),
          ]
            .filter(Boolean)
            .join(" · ") || "Project"
        }
        title={project.headline ?? project.name}
        lead={project.overview}
        meta={meta}
        chips={project.chips}
        link={project.link}
        cover={{ src: project.image, alt: `${project.name}` }}
      />

      {project.html && (
        <ArticleContent className="blog-prose prose prose-gray mt-14 max-w-none">
          <div data-case-body>
            <MDXContent code={project.html} components={CASE_MDX_COMPONENTS} />
          </div>
        </ArticleContent>
      )}

      <CaseNext href={project.href} />

      {archived && (
        <Link
          href="/archive"
          className="text-muted-foreground hover:text-foreground group mt-20 inline-flex items-center gap-2 text-[0.9375rem] transition-colors"
        >
          <ArrowLeftIcon className="size-4 transition-transform group-hover:-translate-x-0.5" />
          Back to the archive
        </Link>
      )}
    </article>
  )
}
