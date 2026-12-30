import { notFound } from "next/navigation"
import { MDXContent } from "@content-collections/mdx/react"
import { allWorks } from "content-collections"

import { convertWorkType } from "@/config/converter"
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
import { JobflowCover } from "@/components/site/jobflow-cover"

interface WorkPageByIdProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return allWorks.map((work) => ({
    slug: work.href.split("/").pop(),
  }))
}

export async function generateMetadata({ params }: WorkPageByIdProps) {
  const { slug } = await params
  const work = allWorks.find((work) => work.href === `/work/${slug}`)

  if (!work) {
    notFound()
  }

  const title = `${work.company}: ${work.position}`

  return {
    title,
    description: work.overview,
    alternates: { canonical: work.href },
    openGraph: {
      type: "article",
      url: work.href,
      title,
      description: work.overview,
      siteName: "Malek Gara-Hellal",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: work.overview,
    },
  }
}

export default async function WorkPageById({ params }: WorkPageByIdProps) {
  const { slug } = await params

  const work = allWorks.find((work) => work.href === `/work/${slug}`)

  if (!work) {
    notFound()
  }

  const end =
    work.endDate.toLowerCase() === "present"
      ? "now"
      : work.endDate.replace(",", "")
  const meta: CaseMeta[] = [
    { label: "Role", value: work.role ?? work.position },
    {
      label: "Timeline",
      value: work.timeline ?? `${work.startDate.replace(",", "")} to ${end}`,
    },
    {
      label: "Where",
      value:
        work.platform ?? [work.place, work.location].filter(Boolean).join(", "),
    },
  ]

  return (
    <article>
      <JsonLd
        data={getArticleJsonLd({
          href: work.href,
          headline: `${work.company}: ${work.position}`,
          description: work.overview,
          publishedAt: work.publishedAt,
          updatedAt: work.updatedAt,
        })}
      />
      <CaseToc />
      <CaseHeader
        eyebrow={
          work.eyebrow ?? `${work.company} · ${convertWorkType(work.type)}`
        }
        title={work.headline ?? work.company}
        lead={work.overview}
        meta={meta}
        chips={work.chips ?? work.skills}
        link={work.link}
        coverNode={work.href === "/work/jobflow" ? <JobflowCover /> : undefined}
      />

      <ArticleContent className="blog-prose prose prose-gray mt-14 max-w-none">
        <div data-case-body>
          <MDXContent code={work.html} components={CASE_MDX_COMPONENTS} />
        </div>
      </ArticleContent>

      <CaseNext href={work.href} />
    </article>
  )
}
