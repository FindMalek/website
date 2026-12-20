"use client"

import { useSyncExternalStore } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowRightIcon } from "lucide-react"

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/#work", label: "Work" },
  { href: "/blog", label: "Writing" },
  { href: "/archive", label: "Archive" },
]

// The index a broken link most likely meant, from the first path segment.
const NEAREST = [
  { prefix: "/work/", href: "/#work", label: "Selected work" },
  { prefix: "/projects/", href: "/archive", label: "All other projects" },
  { prefix: "/blog/", href: "/blog", label: "All posts" },
]

const subscribe = () => () => {}

export function NotFoundLinks() {
  const pathname = usePathname()
  // Unknown URLs get the prerendered 404, built for /_not-found, so the
  // nearest link is only known in the browser.
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
  const nearest = mounted
    ? NEAREST.find((item) => pathname.startsWith(item.prefix))
    : undefined

  return (
    <nav aria-label="Pages">
      {nearest && (
        <Link
          href={nearest.href}
          className="border-glass-border hover:border-signal/40 group mb-6 flex items-center justify-between gap-6 rounded-2xl border p-5 transition-colors"
        >
          <span className="font-medium">{nearest.label}</span>
          <ArrowRightIcon className="text-faint-foreground group-hover:text-signal size-5 transition-all group-hover:translate-x-1" />
        </Link>
      )}
      <ul className="flex flex-wrap gap-2">
        {LINKS.filter((link) => link.href !== nearest?.href).map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="border-glass-border text-muted-foreground hover:text-foreground hover:border-signal/40 inline-flex h-9 items-center rounded-full border px-4 text-[0.875rem] transition-colors"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
