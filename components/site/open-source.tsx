import { ChevronDownIcon } from "lucide-react"

import type { Contribution, PullRequestCounts } from "@/types"

import { CONTRIBUTIONS, GITHUB_HANDLE } from "@/config/consts"
import { getContributionCounts, getMultipleRepoInfo } from "@/lib/github"

import { Reveal } from "@/components/site/reveal"
import { Section } from "@/components/site/section"

function repoName(url: string) {
  const [owner, name] = url.replace("https://github.com/", "").split("/")
  return { owner, name }
}

const compact = new Intl.NumberFormat("en", { notation: "compact" })

// Matches the counted number: merged PRs, or open ones when none merged yet.
function linkFor(contribution: Contribution, { merged }: PullRequestCounts) {
  const state = merged > 0 ? "is:merged" : "is:open"
  const search = new URLSearchParams({
    q: `is:pr author:${GITHUB_HANDLE} ${state}`,
  })
  return (
    contribution.href ??
    contribution.archive?.post ??
    `${contribution.repo}/pulls?${search}`
  )
}

function mergedLabel(count: number) {
  return `${count} merged ${count === 1 ? "pull request" : "pull requests"}`
}

export async function OpenSourceSection() {
  const featured = CONTRIBUTIONS.filter((c) => c.featured)
  const more = CONTRIBUTIONS.filter((c) => !c.featured)
  const [infos, countsFor] = await Promise.all([
    getMultipleRepoInfo(featured.map((c) => c.repo)),
    getContributionCounts(CONTRIBUTIONS),
  ])
  const starsFor = (repo: string) =>
    infos.find((info) => info.url.toLowerCase() === repo.toLowerCase())?.stars
  const moreCounts = more.map(countsFor)
  const moreMerged = moreCounts.reduce((sum, c) => sum + c.merged, 0)
  const moreOpen = moreCounts.reduce((sum, c) => sum + c.open, 0)

  return (
    <Section id="open-source" eyebrow="Open source">
      <ul className="border-t">
        {featured.map((contribution) => {
          const { owner, name } = repoName(contribution.repo)
          const counts = countsFor(contribution)
          const { merged, open } = counts
          const stars = starsFor(contribution.repo)
          const href = linkFor(contribution, counts)
          const external = !href.startsWith("/")
          return (
            <Reveal as="li" key={contribution.repo} className="border-b">
              <a
                href={href}
                target={external ? "_blank" : undefined}
                rel="noreferrer"
                data-umami-event="oss-click"
                data-umami-event-repo={`${owner}/${name}`}
                className="group flex items-baseline justify-between gap-4 py-3.5"
              >
                <span className="min-w-0">
                  <span className="block truncate">
                    <span className="text-faint-foreground">{owner}/</span>
                    <span className="decoration-current/40 font-medium underline-offset-4 group-hover:underline">
                      {name}
                    </span>
                  </span>
                  <span className="text-muted-foreground mt-0.5 block text-[0.8125rem]">
                    {mergedLabel(merged)}
                    {open > 0 && `, ${open} open`}
                    {contribution.archive && ", now closed source"}
                  </span>
                </span>
                {typeof stars === "number" && stars > 0 && (
                  <span
                    className="text-faint-foreground shrink-0 text-[0.8125rem] tabular-nums"
                    title={`${stars} stars on GitHub`}
                  >
                    {compact.format(stars)} stars
                  </span>
                )}
              </a>
            </Reveal>
          )
        })}
      </ul>
      {more.length > 0 && (
        <Reveal>
          <details className="group/more border-b">
            <summary className="hover:text-foreground text-muted-foreground flex cursor-pointer list-none items-center justify-between gap-3 py-3.5 transition-colors [&::-webkit-details-marker]:hidden">
              <span>And {more.length} more</span>
              <span className="text-muted-foreground flex items-center gap-2 text-[0.8125rem]">
                {moreMerged} merged · {moreOpen} open
                <ChevronDownIcon
                  aria-hidden
                  className="size-4 transition-transform group-open/more:rotate-180"
                />
              </span>
            </summary>
            <ul className="pb-2">
              {more.map((contribution) => {
                const { owner, name } = repoName(contribution.repo)
                const counts = countsFor(contribution)
                const { merged, open } = counts
                return (
                  <li key={contribution.repo}>
                    <a
                      href={linkFor(contribution, counts)}
                      target="_blank"
                      rel="noreferrer"
                      data-umami-event="oss-click"
                      data-umami-event-repo={`${owner}/${name}`}
                      className="group flex items-center justify-between gap-3 py-2"
                    >
                      <span className="min-w-0 truncate text-[0.875rem]">
                        <span className="text-faint-foreground">{owner}/</span>
                        <span className="decoration-current/40 underline-offset-4 group-hover:underline">
                          {name}
                        </span>
                      </span>
                      {merged > 0 ? (
                        <span className="text-muted-foreground shrink-0 text-[0.8125rem] tabular-nums">
                          {merged} merged
                          {open > 0 && ` · ${open} open`}
                        </span>
                      ) : (
                        <span className="text-muted-foreground shrink-0 text-[0.8125rem] tabular-nums">
                          {open} open
                        </span>
                      )}
                    </a>
                  </li>
                )
              })}
            </ul>
          </details>
        </Reveal>
      )}
    </Section>
  )
}
