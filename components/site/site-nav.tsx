"use client"

import { usePathname } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { motion } from "motion/react"

import { cn } from "@/lib/utils"

import { Link } from "@/components/site/link"
import { NAV_SECTIONS } from "@/components/site/nav-sections"
import { ThemeSwitch } from "@/components/site/theme-switch"
import { useActiveSection } from "@/components/site/use-active-section"

const SECTION_IDS = NAV_SECTIONS.map((section) => section.id)

export function SiteNav() {
  const pathname = usePathname()
  const isHome = pathname === "/"
  const active = useActiveSection(SECTION_IDS, isHome)

  return (
    <header
      data-site-nav
      className="pointer-events-none fixed inset-x-0 top-0 z-40 print:hidden"
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-4">
        <div className="flex flex-1 justify-start">
          {!isHome && (
            <Link
              href="/"
              className="glass text-muted-foreground hover:text-foreground pointer-events-auto flex h-9 items-center gap-1.5 rounded-full pl-3 pr-4 text-[0.8125rem] transition-colors"
            >
              <ArrowLeftIcon className="size-3.5" aria-hidden />
              Home
            </Link>
          )}
        </div>

        <nav
          aria-label="Sections"
          className="glass pointer-events-auto hidden items-center gap-0.5 rounded-full p-1 sm:flex"
        >
          {NAV_SECTIONS.map((section) => {
            const selected = isHome && active === section.id
            return (
              <Link
                key={section.id}
                href={`/#${section.id}`}
                aria-current={selected ? "location" : undefined}
                className={cn(
                  "relative rounded-full px-3.5 py-1.5 text-[0.8125rem] transition-colors",
                  selected
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {selected && (
                  <motion.span
                    layoutId="site-nav-pill"
                    className="bg-foreground/10 absolute inset-0 rounded-full"
                    transition={{ type: "spring", bounce: 0.18, duration: 0.5 }}
                  />
                )}
                <span className="relative">{section.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="pointer-events-auto flex flex-1 justify-end">
          <ThemeSwitch />
        </div>
      </div>
    </header>
  )
}
