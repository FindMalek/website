import Link from "next/link"
import { ArrowUpRightIcon } from "lucide-react"

import { getVisiblePosts } from "@/lib/blog"

import { Reveal } from "@/components/site/reveal"
import { Section } from "@/components/site/section"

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
      title="Notes from building"
      aside={
        <Link
          href="/blog"
          className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-[0.8125rem] transition-colors"
        >
          All posts <ArrowUpRightIcon className="size-3.5" aria-hidden />
        </Link>
      }
    >
      <ul className="-mx-3">
        {posts.map((post) => (
          <Reveal as="li" key={post.href}>
            <Link
              href={post.href}
              className="hover:bg-foreground/[0.04] group flex items-baseline justify-between gap-6 rounded-xl px-3 py-3 transition-colors"
            >
              <span className="group-hover:text-foreground text-foreground/90 text-[0.9375rem] leading-snug">
                {post.title}
              </span>
              <time
                dateTime={post.publishedAt}
                className="text-faint-foreground shrink-0 font-mono text-[0.75rem]"
              >
                {dateFormat.format(new Date(post.publishedAt))}
              </time>
            </Link>
          </Reveal>
        ))}
      </ul>
    </Section>
  )
}
