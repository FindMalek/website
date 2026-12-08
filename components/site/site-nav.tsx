"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import { ChevronDownIcon } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

import { Link } from "@/components/site/link"
import {
  ARCHIVE_PATH,
  NAV_SECTIONS,
  sectionNumber,
} from "@/components/site/nav-sections"
import { ThemeSwitch } from "@/components/site/theme-switch"
import { useActiveSection } from "@/components/site/use-active-section"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

const SECTION_IDS = NAV_SECTIONS.map((section) => section.id)

interface IndexEntry {
  id: string
  number: string | null
  label: string
  href: string
  current: boolean
  ariaCurrent?: "location" | "page" | "true"
}

function useIndex(): { entries: IndexEntry[]; current?: IndexEntry } {
  const pathname = usePathname()
  const isHome = pathname === "/"
  const active = useActiveSection(SECTION_IDS, isHome)

  const entries: IndexEntry[] = NAV_SECTIONS.map((section) => {
    const current = isHome
      ? active === section.id
      : section.paths.some((path) => pathname.startsWith(path))
    return {
      id: section.id,
      number: sectionNumber(section.id),
      label: section.label,
      href: `/#${section.id}`,
      current,
      ariaCurrent: current ? (isHome ? "location" : "true") : undefined,
    }
  })
  const onArchive = pathname === ARCHIVE_PATH
  entries.push({
    id: "archive",
    number: null,
    label: "Archive",
    href: ARCHIVE_PATH,
    current: onArchive,
    ariaCurrent: onArchive ? "page" : undefined,
  })

  return { entries, current: entries.find((entry) => entry.current) }
}

// A four point star: lit on the current entry, the site's signal blue.
function StarMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden className={className}>
      <path
        d="M6 0.5 L7.1 4.9 L11.5 6 L7.1 7.1 L6 11.5 L4.9 7.1 L0.5 6 L4.9 4.9 Z"
        fill="currentColor"
      />
    </svg>
  )
}

function Marker({ lit, layoutId }: { lit: boolean; layoutId: string }) {
  const reduceMotion = useReducedMotion()
  return (
    <span aria-hidden className="relative grid size-3 place-items-center">
      <span className="bg-faint-foreground/60 size-[3px] rounded-full" />
      {lit && (
        <motion.span
          layoutId={layoutId}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { type: "spring", bounce: 0.25, duration: 0.5 }
          }
          className="text-signal absolute inset-0 grid place-items-center drop-shadow-[0_0_6px_var(--signal)]"
        >
          <StarMark className="size-3" />
        </motion.span>
      )}
    </span>
  )
}

function EntryLabel({
  entry,
  numberClassName,
}: {
  entry: IndexEntry
  numberClassName?: string
}) {
  return (
    <>
      {entry.number && (
        <span
          className={cn(
            "text-faint-foreground font-mono text-[0.6875rem] tabular-nums",
            numberClassName
          )}
        >
          {entry.number}
        </span>
      )}
      <span
        className={cn(
          "transition-colors",
          entry.current
            ? "text-foreground"
            : "text-muted-foreground group-hover:text-foreground"
        )}
      >
        {entry.label}
      </span>
    </>
  )
}

function PhoneIndex({
  entries,
  current,
}: {
  entries: IndexEntry[]
  current?: IndexEntry
}) {
  const [open, setOpen] = useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={
          current ? `Index, now at ${current.label}` : "Index of this site"
        }
        className="glass pointer-events-auto flex h-11 items-center gap-2 rounded-full pl-3.5 pr-3 text-[0.8125rem] md:hidden"
      >
        <Marker lit={!!current} layoutId="site-index-phone-trigger" />
        {current ? (
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            {current.number && (
              <span className="text-faint-foreground hidden font-mono text-[0.6875rem] min-[380px]:inline">
                {current.number}
              </span>
            )}
            {current.label}
          </span>
        ) : (
          <span className="text-muted-foreground">Index</span>
        )}
        <ChevronDownIcon
          aria-hidden
          className={cn(
            "text-faint-foreground size-3.5 transition-transform motion-reduce:transition-none",
            open && "rotate-180"
          )}
        />
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="bg-background/90 border-glass-border text-foreground w-60 rounded-2xl border p-1.5 backdrop-blur-xl shadow-[0_16px_40px_-16px_rgb(0_0_0/0.45)] motion-reduce:animate-none"
      >
        <nav aria-label="Index">
          <ul className="flex flex-col">
            {entries.map((entry) => (
              <li
                key={entry.id}
                className={cn(
                  entry.id === "archive" &&
                    "border-glass-border mt-1 border-t pt-1"
                )}
              >
                <Link
                  href={entry.href}
                  aria-current={entry.ariaCurrent}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "group flex h-11 items-center gap-3 rounded-xl px-3 text-[0.875rem] transition-colors",
                    entry.current ? "bg-foreground/8" : "hover:bg-foreground/5"
                  )}
                >
                  <Marker lit={entry.current} layoutId="site-index-phone" />
                  <EntryLabel entry={entry} />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </PopoverContent>
    </Popover>
  )
}

export function SiteNav() {
  const { entries, current } = useIndex()

  return (
    <header
      data-site-nav
      className="pointer-events-none fixed inset-x-0 top-0 z-40 print:hidden"
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-4">
        <Link
          href="/"
          aria-label="Malek Gara-Hellal, home"
          className="glass text-foreground hover:text-signal pointer-events-auto flex h-11 items-center gap-2 rounded-full px-3.5 text-[0.8125rem] font-medium transition-colors md:h-9"
        >
          <StarMark className="text-signal size-3" />
          <span className="hidden lg:inline">Malek</span>
        </Link>

        <div className="flex items-center gap-2">
          <nav
            aria-label="Index"
            className="glass pointer-events-auto hidden items-center rounded-full px-1.5 md:flex"
          >
            {entries.map((entry) => (
              <Link
                key={entry.id}
                href={entry.href}
                aria-current={entry.ariaCurrent}
                className={cn(
                  "group flex h-9 items-center gap-1.5 whitespace-nowrap px-2.5 text-[0.8125rem] lg:px-3",
                  entry.id === "archive" &&
                    "border-glass-border ml-1 border-l pl-3.5"
                )}
              >
                <Marker lit={entry.current} layoutId="site-index" />
                <EntryLabel entry={entry} numberClassName="hidden lg:inline" />
              </Link>
            ))}
          </nav>
          <div className="pointer-events-auto md:hidden">
            <PhoneIndex entries={entries} current={current} />
          </div>
          <div className="pointer-events-auto">
            <ThemeSwitch />
          </div>
        </div>
      </div>
    </header>
  )
}
