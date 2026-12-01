import { getPostBySlug, getVisiblePosts } from "@/lib/blog"
import { formatPostDate } from "@/lib/format-post-date"
import { renderOgCard } from "@/lib/og-image"

// Not the opengraph-image convention: that would override the hand-made
// covers. getPostImageUrl points here only for posts without a cover.
export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return getVisiblePosts().map((post) => ({ slug: post.slug }))
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    return new Response("Not found", { status: 404 })
  }

  return renderOgCard({
    section: "blog",
    stamp: post.publishedAt.slice(0, 4),
    title: post.title,
    description: post.excerpt,
    specs: [
      { label: "Published", value: formatPostDate(post.publishedAt) },
      { label: "Read", value: `${post.readingTimeMinutes} min` },
      ...(post.tags?.[0] ? [{ label: "Tag", value: post.tags[0] }] : []),
    ],
  })
}
