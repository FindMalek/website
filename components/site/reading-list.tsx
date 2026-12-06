"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react"

import { BOOKS } from "@/config/consts"

type Book = (typeof BOOKS)[number]

// 160px wide card: 8px padding around a 2:3 cover.
const COVER_HEIGHT = 232
const EDGE = 8

// Hovering a row floats the full cover beside the list, like WritingList.
export function ReadingList() {
  const [hovered, setHovered] = useState<Book | null>(null)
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
          top.set(
            Math.max(
              EDGE,
              Math.min(
                event.clientY - 120,
                window.innerHeight - COVER_HEIGHT - EDGE
              )
            )
          )
          left.set((listRef.current?.getBoundingClientRect().right ?? 0) + 32)
        }}
        onPointerLeave={() => setHovered(null)}
      >
        {BOOKS.map((book) => (
          <li
            key={book.id}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setHovered(book)
            }}
            className="group flex items-center gap-4 rounded-xl px-3 py-2.5"
          >
            <Image
              src={book.image}
              alt=""
              width={24}
              height={36}
              className="ring-glass-border h-9 w-6 shrink-0 rounded-[3px] object-cover ring-1"
            />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-foreground/90 group-hover:text-foreground truncate text-[0.9375rem] leading-snug transition-colors">
                  {book.title}
                </span>
                {book.note && (
                  <span className="text-muted-foreground line-clamp-1 text-[0.8125rem]">
                    {book.note}
                  </span>
                )}
              </span>
              <span className="text-faint-foreground shrink-0 truncate text-[0.8125rem]">
                {book.author}
              </span>
            </span>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {hovered && (
          <motion.div
            key={hovered.id}
            aria-hidden
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            className="glass pointer-events-none fixed z-30 hidden w-[160px] overflow-hidden rounded-2xl p-2 shadow-2xl xl:block"
            style={{ left, top }}
          >
            <div className="relative aspect-[2/3] w-full overflow-hidden rounded-lg">
              <Image
                src={hovered.image}
                alt=""
                fill
                sizes="160px"
                className="object-cover"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
