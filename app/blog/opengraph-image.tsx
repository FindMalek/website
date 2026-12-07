import { getVisiblePosts } from "@/lib/blog"
import { formatPostDate } from "@/lib/format-post-date"
import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  renderOgCard,
} from "@/lib/og-image"

export const alt = "Blog by Malek Gara-Hellal"
export const size = OG_IMAGE_SIZE
export const contentType = OG_IMAGE_CONTENT_TYPE
export const revalidate = 3600

export default function Image() {
  const posts = getVisiblePosts()

  return renderOgCard({
    section: "blog",
    title: "Notes from building",
    description: "What broke, what I tried, and what actually worked.",
    specs: [
      { label: "Posts", value: String(posts.length) },
      ...(posts[0]
        ? [{ label: "Latest", value: formatPostDate(posts[0].publishedAt) }]
        : []),
    ],
  })
}
