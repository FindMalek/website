import Link from "next/link"

import { CV_URL } from "@/config/links"
import { siteConfig } from "@/config/site"

import { NowPlaying } from "@/components/site/now-playing"

const LINKS = [
  { label: "Archive", href: "/archive" },
  { label: "Writing", href: "/blog" },
  { label: "CV", href: CV_URL },
  { label: "llms.txt", href: "/llms.txt" },
]

export function SiteFooter() {
  return (
    <footer className="relative pb-36 pt-16 print:hidden">
      <div className="mb-10 min-h-11">
        <NowPlaying />
      </div>
      <p className="font-display text-muted-foreground text-[1.75rem] italic leading-none">
        Thanks for stopping by.
      </p>
      <div className="text-faint-foreground mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.8125rem]">
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            data-umami-event="footer-click"
            data-umami-event-target={link.label}
            className="hover:text-foreground transition-colors"
          >
            {link.label}
          </Link>
        ))}
        <span className="ml-auto">
          © {new Date().getFullYear()} {siteConfig.author.name} · Built in
          Monastir
        </span>
      </div>
    </footer>
  )
}
