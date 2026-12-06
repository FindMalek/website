"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react"

import { Link } from "@/components/site/link"

export interface WritingRow {
  href: string
  title: string
  date: string
  dateLabel: string
  excerpt: string
  image?: string
  imageAlt?: string
  meta?: string
}

// Hovering a title floats the post's cover and first line beside the list.
export function WritingList({
  posts,
  showExcerpt = false,
}: {
  posts: WritingRow[]
  showExcerpt?: boolean
}) {
  const [hovered, setHovered] = useState<WritingRow | null>(null)
  const top = useMotionValue(0)
  const left = useMotionValue(0)
  const listRef = useRef<HTMLUListElement>(null)
  const reduceMotion = useReducedMotion()

  return (
    <div className="relative">
      <ul
        ref={listRef}
        className="-mx-3"
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return
          top.set(event.clientY - 90)
          left.set((listRef.current?.getBoundingClientRect().right ?? 0) + 32)
        }}
        onPointerLeave={() => setHovered(null)}
      >
        {posts.map((post) => (
          <li key={post.href}>
            <Link
              href={post.href}
              data-cursor="Read"
              data-umami-event="post-click"
              data-umami-event-post={post.href}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setHovered(post)
              }}
              className="hover:bg-foreground/[0.04] group flex items-baseline justify-between gap-6 rounded-xl px-3 py-3 transition-colors"
            >
              <span className="flex min-w-0 flex-col gap-1">
                <span className="text-foreground/90 group-hover:text-foreground text-[0.9375rem] leading-snug">
                  {post.title}
                </span>
                {showExcerpt && (
                  <span className="text-muted-foreground line-clamp-1 text-[0.8125rem]">
                    {post.excerpt}
                  </span>
                )}
              </span>
              <time
                dateTime={post.date}
                className="text-faint-foreground shrink-0 font-mono text-[0.75rem]"
              >
                {post.dateLabel}
                {post.meta && (
                  <span className="mt-1 block text-right">{post.meta}</span>
                )}
              </time>
            </Link>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {hovered && (
          <motion.div
            key={hovered.href}
            aria-hidden
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            className="glass pointer-events-none fixed z-30 hidden w-[260px] overflow-hidden rounded-2xl shadow-2xl xl:block"
            style={{ left, top }}
          >
            {hovered.image && (
              <div className="relative aspect-[1200/630] w-full">
                <Image
                  src={hovered.image}
                  alt=""
                  fill
                  sizes="260px"
                  className="object-cover"
                />
              </div>
            )}
            <p className="text-muted-foreground line-clamp-3 p-3 text-[0.75rem] leading-relaxed">
              {hovered.excerpt}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
