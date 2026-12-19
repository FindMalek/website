import { ArrowUpRightIcon } from "lucide-react"

import { ARCHIVE } from "@/config/archive"
import { SELECTED_WORK, type SelectedWork } from "@/config/selected-work"
import { cn } from "@/lib/utils"

import { Link } from "@/components/site/link"
import { Reveal } from "@/components/site/reveal"
import { Section } from "@/components/site/section"
import { WorkCover } from "@/components/site/work-cover"

// Keeps the arrow on the same line as the last word, so a long line wraps
// like a sentence instead of leaving the arrow alone at the edge.
function WithArrow({ text, className }: { text: string; className?: string }) {
  const cut = text.lastIndexOf(" ")
  return (
    <>
      {text.slice(0, cut + 1)}
      <span className="whitespace-nowrap">
        {text.slice(cut + 1)}
        <ArrowUpRightIcon
          aria-hidden
          className={cn(
            "ml-1 inline-block size-3.5 align-[-0.125em] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none",
            className
          )}
        />
      </span>
    </>
  )
}

function WorkCard({
  work,
  featured = false,
}: {
  work: SelectedWork
  featured?: boolean
}) {
  return (
    <Link
      href={work.href}
      data-umami-event="work-card"
      data-umami-event-project={work.title}
      className="group block h-full"
    >
      <div
        className={cn(
          "ring-glass-border relative overflow-hidden ring-1",
          featured
            ? "aspect-[16/10] rounded-[18px] sm:aspect-[2/1]"
            : "aspect-[16/10] rounded-[14px]"
        )}
      >
        <WorkCover cover={work.cover} />
      </div>
      <div className={cn("px-1", featured ? "mt-4" : "mt-2.5")}>
        <h3
          className={cn(
            "font-medium leading-snug",
            featured ? "text-[1rem]" : "text-[0.9375rem]"
          )}
        >
          {work.title}{" "}
          <span className="text-faint-foreground font-normal">
            ·{" "}
            <WithArrow
              text={work.tagline}
              className="group-hover:text-signal"
            />
          </span>
        </h3>
        <p className="text-faint-foreground mt-0.5 text-[0.8125rem]">
          {work.meta}
        </p>
        <p
          className={cn(
            "text-muted-foreground leading-relaxed",
            featured ? "mt-2.5 text-[0.9375rem]" : "mt-2 text-[0.875rem]"
          )}
        >
          {work.description}
        </p>
      </div>
    </Link>
  )
}

// The first two lead, full width; the rest sit two to a row under them.
const FEATURED = 2

export function SelectedWorkSection() {
  const featured = SELECTED_WORK.slice(0, FEATURED)
  const rest = SELECTED_WORK.slice(FEATURED)

  return (
    <Section id="work" eyebrow="Case studies">
      <ul className="space-y-12">
        {featured.map((work) => (
          <Reveal as="li" key={work.href}>
            <WorkCard work={work} featured />
          </Reveal>
        ))}
      </ul>
      <ul className="mt-12 grid gap-x-5 gap-y-8 sm:grid-cols-2">
        {rest.map((work) => (
          <Reveal as="li" key={work.href}>
            <WorkCard work={work} />
          </Reveal>
        ))}
      </ul>
      <Reveal className="mt-10">
        <Link
          href="/archive"
          data-umami-event="archive-click"
          data-umami-event-project="case-studies-row"
          className="border-glass-border hover:border-signal/40 text-muted-foreground hover:text-foreground group flex h-12 items-center gap-3 border-y border-dashed px-1 text-[0.875rem] transition-colors"
        >
          <span className="eyebrow shrink-0">Archive</span>
          <span className="min-w-0 flex-1 truncate">
            {ARCHIVE.length} more projects, experiments included
          </span>
          <ArrowUpRightIcon
            aria-hidden
            className="group-hover:text-signal size-3.5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
          />
        </Link>
      </Reveal>
    </Section>
  )
}
