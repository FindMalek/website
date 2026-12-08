import { CV_URL } from "@/config/links"
import { siteConfig } from "@/config/site"

import { Link } from "@/components/site/link"
import { NightSky } from "@/components/site/night-sky/night-sky"
import { NowPlaying } from "@/components/site/now-playing"

// CV and llms.txt are route handlers, not pages: a plain anchor keeps
// Next from prefetching them on every page view.
const LINKS = [
  { label: "Archive", href: "/archive", page: true },
  { label: "Writing", href: "/blog", page: true },
  { label: "CV", href: CV_URL, page: false },
  { label: "llms.txt", href: "/llms.txt", page: false },
]

export function SiteFooter() {
  // oxlint-disable-next-line react/purity -- prerendered, so the year is fixed at build time
  const year = new Date().getFullYear()
  return (
    <footer className="relative pt-16 print:hidden">
      <div data-now-playing className="mb-10 empty:hidden">
        <NowPlaying />
      </div>
      <p className="font-display text-muted-foreground text-[1.75rem] leading-none">
        You made it to the ground. Look up for a minute.
      </p>
      <div className="text-faint-foreground mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.8125rem]">
        {LINKS.map((link) => {
          const props = {
            href: link.href,
            "data-umami-event": "footer-click",
            "data-umami-event-target": link.label,
            className: "hover:text-foreground transition-colors",
          }
          return link.page ? (
            <Link key={link.href} {...props}>
              {link.label}
            </Link>
          ) : (
            <a key={link.href} {...props}>
              {link.label}
            </a>
          )
        })}
        <span className="ml-auto">
          © {year} {siteConfig.author.name} · Built in Monastir
        </span>
      </div>
      <NightSky />
    </footer>
  )
}
