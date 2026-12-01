import Link from "next/link"

import { CV_URL } from "@/config/links"
import { siteConfig } from "@/config/site"

import { NowPlaying } from "@/components/site/now-playing"

// Files, not pages: a <Link> prefetches them as RSC, and /cv.pdf redirects
// cross-origin without RXRESUME_API_KEY, which logs a CORS error.
const LINKS = [
  { label: "Archive", href: "/archive" },
  { label: "Writing", href: "/blog" },
  { label: "CV", href: CV_URL, file: true },
  { label: "llms.txt", href: "/llms.txt", file: true },
]

export function SiteFooter() {
  return (
    <footer className="relative pb-36 pt-16 print:hidden">
      <div className="mb-10 empty:hidden">
        <NowPlaying />
      </div>
      <p className="font-display text-muted-foreground text-[1.75rem] leading-none">
        Thanks for stopping by.
      </p>
      <div className="text-faint-foreground mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.8125rem]">
        {LINKS.map(({ file, ...link }) => {
          const Anchor = file ? "a" : Link
          return (
            <Anchor
              key={link.href}
              href={link.href}
              data-umami-event="footer-click"
              data-umami-event-target={link.label}
              className="hover:text-foreground transition-colors"
            >
              {link.label}
            </Anchor>
          )
        })}
        <span className="ml-auto">
          © {new Date().getFullYear()} {siteConfig.author.name} · Built in
          Monastir
        </span>
      </div>
    </footer>
  )
}
