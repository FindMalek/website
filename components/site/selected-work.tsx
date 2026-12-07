import Link from "next/link"
import { ArrowUpRightIcon } from "lucide-react"

import { SELECTED_WORK, type SelectedWork } from "@/config/selected-work"
import { cn } from "@/lib/utils"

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
        data-cursor="Open case study"
        className={cn(
          "ring-glass-border relative overflow-hidden ring-1",
          featured
            ? "aspect-[16/10] rounded-[18px] sm:aspect-[2/1]"
            : "aspect-[16/10] rounded-[14px]"
        )}
      >
        <WorkCover cover={work.cover} priority={featured} />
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
            · <WithArrow text={work.tagline} className="group-hover:text-signal" />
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

export function SelectedWorkSection() {
  const [featured, ...rest] = SELECTED_WORK

  return (
    <Section id="work" eyebrow="Case studies">
      <Reveal>
        <WorkCard work={featured} featured />
      </Reveal>
      <ul className="mt-10 grid gap-x-5 gap-y-8 sm:grid-cols-2">
        {rest.map((work) => (
          <Reveal as="li" key={work.href}>
            <WorkCard work={work} />
          </Reveal>
        ))}
        <Reveal as="li">
          <Link
            href="/archive"
            className="border-glass-border hover:border-signal/40 text-muted-foreground hover:text-foreground group flex h-full min-h-32 flex-col justify-end rounded-[14px] border border-dashed p-5 text-[0.875rem] leading-relaxed transition-colors"
          >
            <span className="eyebrow mb-2">Archive</span>
            <span>
              <WithArrow text="Everything else, including the experiments, is in the archive" />
            </span>
          </Link>
        </Reveal>
      </ul>
    </Section>
  )
}
