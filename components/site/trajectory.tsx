import Link from "next/link"
import { allWorks } from "content-collections"

import { groupWorkByCompany, sortWorkExperiences } from "@/lib/utils"

import { Reveal } from "@/components/site/reveal"
import { Section } from "@/components/site/section"

function yearOf(date: string) {
  if (date.toLowerCase() === "present") return "Now"
  return date.match(/\d{4}/)?.[0] ?? date
}

function span(start: string, end: string) {
  const from = yearOf(start)
  const to = yearOf(end)
  if (from === to) return from
  if (to === "Now") return `${from} to now`
  return `${from} to ${to.slice(2)}`
}

function country(location?: string) {
  return location?.split(",")[0]?.trim()
}

export function TrajectorySection() {
  const groups = groupWorkByCompany(sortWorkExperiences(allWorks))

  return (
    <Section id="trajectory" eyebrow="Experience" title="Trajectory">
      <ol className="relative">
        <span
          aria-hidden
          className="absolute bottom-3 left-[5px] top-2 w-px bg-[linear-gradient(to_bottom,var(--signal),color-mix(in_oklch,var(--signal)_10%,transparent))]"
        />
        {groups.map((group) => {
          const latest = group.positions[0]
          const earliest = group.positions[group.positions.length - 1]
          return (
            <Reveal
              as="li"
              key={group.company}
              className="relative pb-9 pl-8 last:pb-0"
            >
              <span
                aria-hidden
                className={
                  group.isCurrentEmployer
                    ? "bg-signal absolute left-0 top-[7px] size-[11px] rounded-full shadow-[0_0_0_4px_var(--signal-soft),0_0_18px_var(--signal)]"
                    : "border-signal/60 bg-background absolute left-[1px] top-[8px] size-[9px] rounded-full border"
                }
              />
              <Link href={latest.href} className="group block">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="group-hover:text-signal font-medium transition-colors">
                    {group.company}
                  </h3>
                  <span className="text-faint-foreground shrink-0 font-mono text-[0.75rem]">
                    {span(earliest.startDate, latest.endDate)}
                  </span>
                </div>
                <p className="text-faint-foreground mt-0.5 text-[0.8125rem]">
                  {group.positions.map((p) => p.position).join(", then ")}
                  {country(latest.location) && (
                    <span className="uppercase tracking-wide">
                      {" "}
                      · {country(latest.location)}
                    </span>
                  )}
                </p>
                <p className="text-muted-foreground mt-2 line-clamp-2 text-[0.9375rem] leading-relaxed">
                  {latest.overview}
                </p>
              </Link>
            </Reveal>
          )
        })}
      </ol>
    </Section>
  )
}
