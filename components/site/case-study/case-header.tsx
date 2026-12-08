import Image from "next/image"

import { Reveal } from "@/components/site/reveal"

export interface CaseMeta {
  label: string
  value: string
}

interface CaseHeaderProps {
  eyebrow: string
  title: string
  lead: string
  meta: CaseMeta[]
  chips?: string[]
  cover?: { src: string; alt: string }
  // A drawn cover in place of a screenshot (Jobflow has no public screens).
  coverNode?: React.ReactNode
  link?: string
}

// The cover sits right under the lead so part of the work shows on the first
// screen; role, timeline and link follow it in one compact row.
export function CaseHeader({
  eyebrow,
  title,
  lead,
  meta,
  chips,
  cover,
  coverNode,
  link,
}: CaseHeaderProps) {
  return (
    <div id="intro" className="scroll-mt-24 pt-24 sm:pt-32">
      <Reveal>
        <p className="eyebrow text-signal">{eyebrow}</p>
        <h1 className="font-display mt-4 text-balance text-[2.25rem] leading-[1.05] tracking-[-0.015em] sm:text-[3rem]">
          {title}
        </h1>
        <p className="text-muted-foreground mt-5 text-pretty text-[1rem] leading-[1.65] sm:text-[1.0625rem] sm:leading-[1.7]">
          {lead}
        </p>
      </Reveal>

      {coverNode && (
        <Reveal delay={0.08} className="mt-8 sm:mt-10">
          <div className="ring-glass-border relative aspect-[16/10] overflow-hidden rounded-[18px] ring-1">
            {coverNode}
          </div>
        </Reveal>
      )}

      {cover && (
        <Reveal delay={0.08} className="mt-8 sm:mt-10">
          <div className="relative overflow-hidden rounded-[22px] p-2.5 sm:p-3">
            <div
              aria-hidden
              className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,var(--signal-soft),transparent_60%),linear-gradient(to_bottom,color-mix(in_oklch,var(--foreground)_6%,transparent),color-mix(in_oklch,var(--foreground)_2%,transparent))]"
            />
            <div className="ring-glass-border bg-background relative aspect-[16/10] overflow-hidden rounded-[14px] ring-1">
              <Image
                src={cover.src}
                alt={cover.alt}
                fill
                priority
                sizes="(min-width: 680px) 640px, 100vw"
                className="object-cover object-top"
              />
            </div>
          </div>
        </Reveal>
      )}

      {(meta.length > 0 || link) && (
        <Reveal
          delay={0.12}
          className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none"
        >
          {meta.map((item) => (
            <div key={item.label} className="min-w-0">
              <p className="eyebrow">{item.label}</p>
              <p className="mt-1.5 text-[0.875rem] leading-snug">
                {item.value}
              </p>
            </div>
          ))}
          {link && (
            <div className="min-w-0">
              <p className="eyebrow">Link</p>
              <a
                href={link}
                target="_blank"
                rel="noreferrer"
                title={link}
                className="link-underline mt-1.5 block truncate text-[0.875rem]"
              >
                {link.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
              </a>
            </div>
          )}
        </Reveal>
      )}

      {chips && chips.length > 0 && (
        <Reveal delay={0.14} className="mt-6 flex flex-wrap gap-1.5">
          {chips.map((chip) => (
            <span
              key={chip}
              className="border-glass-border text-muted-foreground rounded-full border px-2.5 py-1 text-[0.75rem]"
            >
              {chip}
            </span>
          ))}
        </Reveal>
      )}
    </div>
  )
}
