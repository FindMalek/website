import type { Metadata } from "next"

import { siteConfig } from "@/config/site"
import { getVisiblePosts, toPostSummary } from "@/lib/blog"

import { BlogIndex } from "@/components/blog/blog-index"
import { Reveal } from "@/components/site/reveal"

// Scheduled posts go live on their date, see isPostLive in lib/blog.ts.
export const revalidate = 3600

const DESCRIPTION =
  "Notes from building things: what broke, what I tried, and what actually worked."

export const metadata: Metadata = {
  title: "Blog",
  description: DESCRIPTION,
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    url: `${siteConfig.url}/blog`,
    title: "Blog | Malek Gara-Hellal",
    description: DESCRIPTION,
  },
}

export default function BlogPage() {
  const posts = getVisiblePosts().map(toPostSummary)

  return (
    <div className="pb-10 pt-32">
      <Reveal>
        <p className="eyebrow">Writing · {posts.length} posts</p>
        <h1 className="font-display mt-3 text-[2.75rem] leading-none tracking-[-0.015em]">
          Notes from building
        </h1>
        <p className="text-muted-foreground mt-5 max-w-[34rem] text-[1.0625rem] leading-relaxed">
          What broke, what I tried, and what actually worked.
        </p>
      </Reveal>

      <div className="mt-10">
        <BlogIndex posts={posts} />
      </div>
    </div>
  )
}
