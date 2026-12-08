"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { ArrowUpRightIcon } from "lucide-react"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react"

import type { ArchiveEntry, ArchiveState } from "@/config/archive"
import { cn } from "@/lib/utils"

import { Link } from "@/components/site/link"

export interface ArchiveRow extends ArchiveEntry {
  href: string
  image: string
}

const STATE_STYLE: Record<ArchiveState, string> = {
  Live: "text-signal border-signal/40",
  "Open source": "text-muted-foreground border-glass-border",
  Paused: "text-faint-foreground border-glass-border",
  Retired: "text-faint-foreground border-glass-border border-dashed",
  Unfinished: "text-faint-foreground border-glass-border border-dashed",
}

// A preview of the project's image follows the cursor over each row.
export function ArchiveList({ groups }: { groups: [string, ArchiveRow[]][] }) {
  const [hovered, setHovered] = useState<ArchiveRow | null>(null)
  const left = useMotionValue(0)
  const top = useMotionValue(0)
  const reduceMotion = useReducedMotion()
  const listRef = useRef<HTMLDivElement>(null)

  return (
    <div
      ref={listRef}
      className="relative mt-14"
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return
        const right = listRef.current?.getBoundingClientRect().right ?? 0
        left.set(right + 32)
        top.set(event.clientY - 75)
      }}
      onPointerLeave={() => setHovered(null)}
    >
      {groups.map(([year, rows]) => (
        <section key={year} className="border-glass-border border-t py-6">
          <h2 className="text-faint-foreground mb-3 font-mono text-[0.75rem]">
            {year}
          </h2>
          <ul className="-mx-3">
            {rows.map((row) => (
              <li key={row.name}>
                <Link
                  href={row.href}
                  data-umami-event="archive-click"
                  data-umami-event-project={row.name}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") setHovered(row)
                  }}
                  onPointerLeave={() => setHovered(null)}
                  className="hover:bg-foreground/[0.04] group grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 rounded-xl px-3 py-3 transition-colors"
                >
                  <span className="flex items-center gap-2 font-medium">
                    {row.name}
                    <ArrowUpRightIcon
                      aria-hidden
                      className="text-faint-foreground group-hover:text-signal size-3.5 opacity-0 transition-all group-hover:opacity-100"
                    />
                  </span>
                  <span
                    className={cn(
                      "self-start rounded-full border px-2 py-0.5 font-mono text-[0.625rem] uppercase tracking-wider",
                      STATE_STYLE[row.state]
                    )}
                  >
                    {row.state}
                  </span>
                  <span className="text-muted-foreground col-span-2 text-[0.9375rem] leading-relaxed">
                    {row.line}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <AnimatePresence>
        {hovered && (
          <motion.div
            key={hovered.name}
            aria-hidden
            initial={{ opacity: 0, scale: 0.92, rotate: -2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            className="ring-glass-border pointer-events-none fixed z-30 hidden h-[150px] w-[240px] overflow-hidden rounded-xl shadow-2xl ring-1 xl:block"
            style={{ left, top }}
          >
            <Image
              src={hovered.image}
              alt=""
              fill
              sizes="240px"
              className="object-cover object-top"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
