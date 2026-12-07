"use client"

import { useEffect, useState } from "react"

import { cn } from "@/lib/utils"

interface Heading {
  id: string
  text: string
}

// The rail on the left of a case study: one line per section, the current
// one stretched and tinted. Built from the rendered h2s, so MDX stays plain.
export function CaseToc() {
  const [headings, setHeadings] = useState<Heading[]>([])
  const [active, setActive] = useState("intro")

  useEffect(() => {
    const nodes = Array.from(
      document.querySelectorAll<HTMLHeadingElement>("[data-case-body] h2[id]")
    )
    const found = [
      { id: "intro", text: "Intro" },
      ...nodes.map((node) => ({
        id: node.id,
        text: (node.textContent ?? "").replace(/#$/, "").trim(),
      })),
    ]
    // Headings come from the DOM after hydration, so this sync is the point.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHeadings(found)

    const update = () => {
      const line = window.innerHeight * 0.3
      let current = "intro"
      for (const heading of found) {
        const el = document.getElementById(heading.id)
        if (el && el.getBoundingClientRect().top <= line) current = heading.id
      }
      setActive(current)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])

  if (headings.length < 3) return null

  return (
    <nav
      aria-label="On this page"
      className="fixed left-6 top-1/2 z-30 hidden -translate-y-1/2 xl:block print:hidden"
    >
      <ul className="flex flex-col gap-2.5">
        {headings.map((heading) => {
          const selected = heading.id === active
          return (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                className="group flex items-center gap-3"
                aria-current={selected ? "location" : undefined}
              >
                <span
                  className={cn(
                    "h-px transition-all duration-300",
                    selected
                      ? "bg-signal w-6"
                      : "bg-faint-foreground/50 group-hover:bg-foreground w-3"
                  )}
                />
                <span
                  className={cn(
                    "max-w-[12rem] truncate text-[0.75rem] transition-all duration-300",
                    selected
                      ? "text-foreground opacity-100"
                      : "text-muted-foreground opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                  )}
                >
                  {heading.text}
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
