import { ArrowUpRightIcon } from "lucide-react"

import { getPostCover, getVisiblePosts } from "@/lib/blog"

import { Link } from "@/components/site/link"
import { Reveal } from "@/components/site/reveal"
import { Section } from "@/components/site/section"
import { WritingList } from "@/components/site/writing-list"

const dateFormat = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "numeric",
})

export function WritingSection() {
  const posts = getVisiblePosts().slice(0, 5)
  if (posts.length === 0) return null

  return (
    <Section
      id="writing"
      eyebrow="Writing"
      aside={
        <Link
          href="/blog"
          className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-[0.8125rem] transition-colors"
        >
          All posts <ArrowUpRightIcon className="size-3.5" aria-hidden />
        </Link>
      }
    >
      <Reveal>
        <WritingList
          posts={posts.map((post) => ({
            href: post.href,
            title: post.title,
            date: post.publishedAt,
            dateLabel: dateFormat.format(new Date(post.publishedAt)),
            excerpt: post.excerpt,
            image: getPostCover(post),
            imageAlt: post.imageAlt,
          }))}
        />
      </Reveal>
    </Section>
  )
}
