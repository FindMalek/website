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
    <div id="intro" className="scroll-mt-24 pt-32">
      <Reveal>
        <p className="eyebrow text-signal">{eyebrow}</p>
        <h1 className="font-display mt-4 text-balance text-[2.75rem] leading-[1] tracking-[-0.015em] sm:text-[3.25rem]">
          {title}
        </h1>
        <p className="text-muted-foreground mt-5 text-[1.0625rem] leading-[1.7]">
          {lead}
        </p>
      </Reveal>

      <Reveal
        delay={0.08}
        className="border-glass-border mt-10 grid grid-cols-2 gap-x-6 gap-y-6 border-t pt-6 sm:grid-cols-3"
      >
        {meta.map((item) => (
          <div key={item.label}>
            <p className="eyebrow">{item.label}</p>
            <p className="mt-2 text-[0.9375rem] leading-snug">{item.value}</p>
          </div>
        ))}
        {link && (
          <div>
            <p className="eyebrow">Link</p>
            <a
              href={link}
              target="_blank"
              rel="noreferrer"
              title={link}
              className="link-underline mt-2 block truncate text-[0.9375rem]"
            >
              {link.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
            </a>
          </div>
        )}
      </Reveal>

      {chips && chips.length > 0 && (
        <Reveal delay={0.12} className="mt-6 flex flex-wrap gap-1.5">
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

      {coverNode && (
        <Reveal delay={0.16} className="mt-10">
          <div className="ring-glass-border relative aspect-[16/10] overflow-hidden rounded-[18px] ring-1">
            {coverNode}
          </div>
        </Reveal>
      )}

      {cover && (
        <Reveal delay={0.16} className="mt-10">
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
    </div>
  )
}
