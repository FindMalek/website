import { ArrowLeft, ArrowRight } from "lucide-react"

import type { PostSummary } from "@/lib/blog"
import { cn } from "@/lib/utils"

import { Link } from "@/components/site/link"

interface PostPagerProps {
  previous?: PostSummary
  next?: PostSummary
}

export function PostPager({ previous, next }: PostPagerProps) {
  if (!previous && !next) return null

  return (
    <nav aria-label="More posts" className="grid gap-2 sm:grid-cols-2">
      {previous && <PagerLink post={previous} direction="previous" />}
      {next && (
        <PagerLink
          post={next}
          direction="next"
          className={cn("sm:col-start-2", !previous && "sm:col-start-2")}
        />
      )}
    </nav>
  )
}

function PagerLink({
  post,
  direction,
  className,
}: {
  post: PostSummary
  direction: "previous" | "next"
  className?: string
}) {
  const isNext = direction === "next"
  const Icon = isNext ? ArrowRight : ArrowLeft

  return (
    <Link
      href={post.href}
      rel={isNext ? "next" : "prev"}
      className={cn(
        "border-glass-border hover:border-signal/40 focus-visible:ring-ring/50 group flex flex-col gap-1.5 rounded-2xl border p-4 outline-none transition-colors focus-visible:ring-[3px]",
        isNext && "items-end text-right",
        className
      )}
    >
      <span className="text-muted-foreground flex items-center gap-1.5 text-sm">
        {!isNext && (
          <Icon
            className="size-3.5 transition-transform group-hover:-translate-x-0.5"
            aria-hidden
          />
        )}
        {isNext ? "Next post" : "Previous post"}
        {isNext && (
          <Icon
            className="size-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden
          />
        )}
      </span>
      <span className="line-clamp-2 text-pretty text-[0.9375rem] font-medium leading-snug">
        {post.title}
      </span>
    </Link>
  )
}
