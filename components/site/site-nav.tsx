"use client"

import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

import { Link } from "@/components/site/link"
import { NAV_SECTIONS } from "@/components/site/nav-sections"
import { ThemeSwitch } from "@/components/site/theme-switch"
import { useActiveSection } from "@/components/site/use-active-section"

// Every home section is tracked, so scrolling past Writing clears the mark.
const SECTION_IDS = [
  ...NAV_SECTIONS.map((section) => section.id),
  "open-source",
  "reading",
  "contact",
]

export function SiteNav() {
  const pathname = usePathname()
  const isHome = pathname === "/"
  const active = useActiveSection(SECTION_IDS, isHome)

  return (
    <header
      data-site-nav
      className="bg-background/85 fixed inset-x-0 top-0 z-40 backdrop-blur-sm print:hidden"
    >
      <div className="mx-auto flex h-14 max-w-[680px] items-center justify-between gap-4 px-5">
        <Link
          href="/"
          className="text-foreground text-[0.9375rem] font-medium tracking-[-0.01em]"
        >
          Malek<span className="hidden sm:inline"> Gara-Hellal</span>
        </Link>

        <div className="flex items-center gap-1">
          <nav aria-label="Main" className="flex items-center">
            {NAV_SECTIONS.map((section) => {
              const current = isHome
                ? active === section.id
                : section.paths.some((path) => pathname.startsWith(path))
              return (
                <Link
                  key={section.id}
                  href={`/#${section.id}`}
                  aria-current={
                    current ? (isHome ? "location" : "true") : undefined
                  }
                  className={cn(
                    "flex h-11 items-center px-2 text-[0.875rem] underline-offset-[6px] transition-colors sm:px-2.5",
                    current
                      ? "text-foreground underline decoration-1"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {section.label}
                </Link>
              )
            })}
          </nav>
          <ThemeSwitch />
        </div>
      </div>
    </header>
  )
}
