import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { MDXContent } from "@content-collections/mdx/react"
import { ArrowLeft } from "lucide-react"

import { siteConfig } from "@/config/site"
import {
  BLOG_REPO_URL,
  getAdjacentPosts,
  getPostBySlug,
  getPostImageUrl,
  getPostMarkdown,
  getPostMarkdownUrl,
  getPostUrl,
  getVisiblePosts,
} from "@/lib/blog"
import { formatPostDate } from "@/lib/format-post-date"

import { ArticleContent } from "@/components/app/article-content"
import { POST_MDX_COMPONENTS } from "@/components/blog/mdx-components"
import { PostCover } from "@/components/blog/post-cover"
import { PostPager } from "@/components/blog/post-pager"
import { PostToolbar } from "@/components/blog/post-toolbar"
import { Link } from "@/components/site/link"
import { Badge } from "@/components/ui/badge"

interface BlogPostPageProps {
  params: Promise<{ slug: string }>
}

export const dynamicParams = false

export async function generateStaticParams() {
  return getVisiblePosts().map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    notFound()
  }

  const image = {
    url: getPostImageUrl(post),
    alt: post.image ? (post.imageAlt ?? post.title) : siteConfig.name,
  }

  return {
    title: post.title,
    description: post.excerpt,
    alternates: {
      canonical: post.href,
      types: { "text/markdown": getPostMarkdownUrl(post) },
    },
    openGraph: {
      type: "article",
      url: getPostUrl(post),
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [siteConfig.author.name],
      tags: post.tags,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [image],
    },
  }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    notFound()
  }

  const { previous, next } = getAdjacentPosts(slug)
  const {
    title,
    excerpt,
    publishedAt,
    updatedAt,
    tags,
    status,
    image,
    readingTimeMinutes,
    html,
  } = post

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description: excerpt,
    datePublished: publishedAt,
    dateModified: updatedAt ?? publishedAt,
    url: getPostUrl(post),
    image: getPostImageUrl(post),
    keywords: tags,
    author: {
      "@type": "Person",
      name: siteConfig.author.name,
      url: siteConfig.author.url,
    },
  }

  return (
    <div className="w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <article className="pt-28">
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/blog"
            className="text-muted-foreground hover:text-foreground group flex h-8 items-center gap-1.5 rounded-full text-sm transition-colors"
          >
            <ArrowLeft
              className="size-4 transition-transform group-hover:-translate-x-0.5"
              aria-hidden
            />
            All posts
          </Link>

          <PostToolbar
            title={title}
            markdown={getPostMarkdown(post)}
            postUrl={getPostUrl(post)}
            markdownPath={`${post.href}.md`}
            markdownUrl={getPostMarkdownUrl(post)}
            sourceUrl={`${BLOG_REPO_URL}/blob/main/data/blog/${post._meta.filePath}`}
            previous={previous}
            next={next}
          />
        </div>

        <div className="mt-10">
          <p className="eyebrow text-signal">
            <time dateTime={publishedAt}>{formatPostDate(publishedAt)}</time>
            {" · "}
            {readingTimeMinutes} min read
            {updatedAt && (
              <>
                {" · Updated "}
                <time dateTime={updatedAt}>{formatPostDate(updatedAt)}</time>
              </>
            )}
          </p>
          <h1 className="font-display mt-4 text-balance text-[2.5rem] leading-[1.02] tracking-[-0.015em] sm:text-[3rem]">
            {title}
          </h1>
          <p className="text-muted-foreground mt-5 text-pretty text-[1.0625rem] leading-[1.7]">
            {excerpt}
          </p>

          {(status === "draft" || (tags && tags.length > 0)) && (
            <ul className="mt-6 flex flex-wrap items-center gap-1.5">
              {status === "draft" && (
                <li>
                  <Badge variant="outline" className="text-xs">
                    Draft
                  </Badge>
                </li>
              )}
              {tags?.map((tag) => (
                <li key={tag}>
                  <Link
                    href={`/blog?q=${encodeURIComponent(tag)}`}
                    className="border-glass-border text-muted-foreground hover:text-foreground hover:border-signal/40 rounded-full border px-2.5 py-1 text-[0.75rem] transition-colors"
                  >
                    {tag}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {image && (
          <div className="relative mt-10 overflow-hidden rounded-[22px] p-2.5 sm:p-3">
            <div
              aria-hidden
              className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,var(--signal-soft),transparent_60%),linear-gradient(to_bottom,color-mix(in_oklch,var(--foreground)_6%,transparent),color-mix(in_oklch,var(--foreground)_2%,transparent))]"
            />
            <div className="relative">
              <PostCover
                post={post}
                priority
                sizes="(min-width: 680px) 640px, 100vw"
                className="rounded-[14px]"
              />
            </div>
          </div>
        )}

        <ArticleContent className="blog-prose prose prose-gray mt-12 max-w-none pb-12">
          <MDXContent code={html} components={POST_MDX_COMPONENTS} />
        </ArticleContent>
      </article>

      {(previous || next) && (
        <div className="mt-6">
          <PostPager previous={previous} next={next} />
        </div>
      )}
    </div>
  )
}
