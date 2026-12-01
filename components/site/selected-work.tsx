import Image from "next/image"
import Link from "next/link"
import { ArrowUpRightIcon } from "lucide-react"

import { SELECTED_WORK, type SelectedWork } from "@/config/selected-work"

import { PipelineVisual } from "@/components/site/pipeline-visual"
import { Reveal } from "@/components/site/reveal"
import { Section } from "@/components/site/section"

function WorkFrame({
  work,
  priority,
}: {
  work: SelectedWork
  priority: boolean
}) {
  return (
    <div className="relative overflow-hidden rounded-[22px] p-2.5 sm:p-3">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,var(--signal-soft),transparent_60%),linear-gradient(to_bottom,color-mix(in_oklch,var(--foreground)_6%,transparent),color-mix(in_oklch,var(--foreground)_2%,transparent))]"
      />
      <div className="ring-glass-border bg-background relative aspect-[16/10] overflow-hidden rounded-[14px] ring-1">
        {work.image ? (
          <Image
            src={work.image.src}
            alt={work.image.alt}
            fill
            priority={priority}
            sizes="(min-width: 680px) 640px, 100vw"
            className="object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]"
          />
        ) : work.visual === "pipeline" ? (
          <PipelineVisual />
        ) : null}
      </div>
    </div>
  )
}

export function SelectedWorkSection() {
  return (
    <Section id="work" eyebrow="Selected work">
      <ul className="flex flex-col gap-14">
        {SELECTED_WORK.map((work, index) => (
          <Reveal as="li" key={work.href}>
            <Link
              href={work.href}
              data-cursor="Open case study"
              data-umami-event="work-card"
              data-umami-event-project={work.title}
              className="group block"
            >
              <WorkFrame work={work} priority={index === 0} />
              <div className="mt-4 px-1">
                <h3 className="flex items-center gap-1.5 text-[1.0625rem] font-medium">
                  {work.title}
                  <span className="text-faint-foreground font-normal">
                    · {work.tagline}
                  </span>
                  <ArrowUpRightIcon
                    aria-hidden
                    className="text-faint-foreground group-hover:text-signal size-4 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </h3>
                <p className="text-faint-foreground mt-1 text-[0.8125rem]">
                  {work.meta}
                </p>
                <p className="text-muted-foreground mt-2.5 text-[0.9375rem] leading-relaxed">
                  {work.description}
                </p>
              </div>
            </Link>
          </Reveal>
        ))}
      </ul>
      <Reveal className="mt-12 px-1">
        <Link
          href="/archive"
          className="text-muted-foreground hover:text-foreground group inline-flex items-center gap-1.5 text-[0.875rem] transition-colors"
        >
          Everything else, including the experiments, is in the archive
          <ArrowUpRightIcon className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </Reveal>
    </Section>
  )
}
