import { allWorks } from "content-collections"
import { ArrowUpRightIcon, PlusIcon } from "lucide-react"

import { convertWorkType } from "@/config/converter"
import { groupWorkByCompany, sortWorkExperiences } from "@/lib/utils"

import { Link } from "@/components/site/link"
import { Reveal } from "@/components/site/reveal"
import { Section } from "@/components/site/section"

function yearOf(date: string) {
  if (date.toLowerCase() === "present") return "now"
  return date.match(/\d{4}/)?.[0] ?? date
}

function span(start: string, end: string) {
  const from = yearOf(start)
  const to = yearOf(end)
  return from === to ? from : `${from} to ${to}`
}

export function TrajectorySection() {
  const groups = groupWorkByCompany(sortWorkExperiences(allWorks))

  return (
    <Section id="trajectory" eyebrow="Experience">
      <Reveal as="div">
        <ol className="border-glass-border border-t">
          {groups.map((group) => {
            const latest = group.positions[0]
            const earliest = group.positions[group.positions.length - 1]
            const oldestFirst = [...group.positions].reverse()
            return (
              <li key={group.company} className="border-glass-border border-b">
                <details className="group/row">
                  <summary className="hover:bg-foreground/[0.03] -mx-2 grid cursor-pointer list-none grid-cols-[1fr_auto] gap-x-4 rounded-lg px-2 py-4 transition-colors sm:grid-cols-[6.5rem_1fr_auto] [&::-webkit-details-marker]:hidden">
                    <span className="text-faint-foreground col-span-2 font-mono text-[0.75rem] leading-6 tabular-nums sm:col-span-1 sm:pt-px">
                      {span(earliest.startDate, latest.endDate)}
                    </span>
                    <span className="min-w-0">
                      <span className="block leading-6">
                        <span className="font-medium">{group.company}</span>
                        <span className="text-faint-foreground text-[0.875rem]">
                          {" "}
                          · {oldestFirst.map((p) => p.position).join(", then ")}
                        </span>
                      </span>
                      <span className="text-muted-foreground mt-1 block text-[0.875rem] leading-relaxed">
                        {latest.summary}
                      </span>
                    </span>
                    <span
                      aria-hidden
                      className="border-glass-border text-faint-foreground group-hover/row:text-foreground group-open/row:text-signal mt-0.5 grid size-6 place-items-center self-start rounded-full border transition-colors"
                    >
                      <PlusIcon className="size-3.5 transition-transform group-open/row:rotate-45 motion-reduce:transition-none" />
                    </span>
                  </summary>
                  <div className="pb-6 sm:pl-[calc(6.5rem+1rem)]">
                    <p className="text-faint-foreground text-[0.8125rem]">
                      {convertWorkType(latest.type)} · {latest.place} ·{" "}
                      {latest.country}
                    </p>
                    {oldestFirst.map((position) => (
                      <p
                        key={position.href}
                        className="text-muted-foreground mt-2.5 text-[0.9375rem] leading-relaxed"
                      >
                        {group.positions.length > 1 && (
                          <span className="text-foreground">
                            {position.position}.{" "}
                          </span>
                        )}
                        {position.overview}
                      </p>
                    ))}
                    <Link
                      href={latest.href}
                      className="link-underline text-foreground mt-3 inline-flex items-center gap-1 text-[0.875rem]"
                    >
                      More about {group.company}
                      <ArrowUpRightIcon aria-hidden className="size-3.5" />
                    </Link>
                  </div>
                </details>
              </li>
            )
          })}
        </ol>
      </Reveal>
    </Section>
  )
}
