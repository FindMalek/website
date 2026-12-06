import { ChevronDownIcon } from "lucide-react"

import type { Contribution, PullRequestCounts } from "@/types"

import { CONTRIBUTIONS, GITHUB_HANDLE } from "@/config/consts"
import { getMultipleRepoInfo, getPullRequestCounts } from "@/lib/github"

import { Reveal } from "@/components/site/reveal"
import { Section } from "@/components/site/section"

function repoName(url: string) {
  const [owner, name] = url.replace("https://github.com/", "").split("/")
  return { owner, name }
}

const compact = new Intl.NumberFormat("en", { notation: "compact" })

function Star() {
  return (
    <span className="relative grid size-4 place-items-center" aria-hidden>
      <svg
        viewBox="0 0 24 24"
        className="text-faint-foreground group-hover:text-signal size-3.5 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:rotate-[144deg] group-hover:scale-125"
        fill="currentColor"
      >
        <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
      </svg>
      {[0, 72, 144, 216, 288].map((angle) => (
        <span
          key={angle}
          className="bg-signal absolute size-[3px] rounded-full opacity-0 transition-all duration-500 group-hover:opacity-0 motion-safe:group-hover:animate-[star-spark_0.6s_ease-out]"
          style={{ "--spark-angle": `${angle}deg` } as React.CSSProperties}
        />
      ))}
    </span>
  )
}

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
  const [infos, fetchedCounts] = await Promise.all([
    getMultipleRepoInfo(featured.map((c) => c.repo)),
    getPullRequestCounts(
      GITHUB_HANDLE,
      CONTRIBUTIONS.filter((c) => !c.href && !c.archive).map((c) => c.repo)
    ),
  ])
  const starsFor = (repo: string) =>
    infos.find((info) => info.url.toLowerCase() === repo.toLowerCase())?.stars
  const countsFor = (contribution: Contribution): PullRequestCounts => {
    const { owner, name } = repoName(contribution.repo)
    const fetched = fetchedCounts[`${owner}/${name}`.toLowerCase()]
    if (fetched) return fetched
    const open = contribution.pullRequests.filter((pr) => pr.open).length
    return { merged: contribution.pullRequests.length - open, open }
  }
  const moreCounts = more.map(countsFor)
  const moreMerged = moreCounts.reduce((sum, c) => sum + c.merged, 0)
  const moreOpen = moreCounts.reduce((sum, c) => sum + c.open, 0)

  return (
    <Section id="open-source" eyebrow="Open source">
      <ul className="grid gap-2 sm:grid-cols-2">
        {featured.map((contribution) => {
          const { owner, name } = repoName(contribution.repo)
          const counts = countsFor(contribution)
          const { merged, open } = counts
          const stars = starsFor(contribution.repo)
          const href = linkFor(contribution, counts)
          const external = !href.startsWith("/")
          return (
            <Reveal as="li" key={contribution.repo}>
              <a
                href={href}
                target={external ? "_blank" : undefined}
                rel="noreferrer"
                data-umami-event="oss-click"
                data-umami-event-repo={`${owner}/${name}`}
                className="hover:border-signal/40 group flex h-full flex-col justify-between gap-3 rounded-2xl border p-4 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-faint-foreground font-mono text-[0.6875rem]">
                      {owner}/
                    </p>
                    <p className="group-hover:text-signal font-medium transition-colors">
                      {name}
                    </p>
                  </div>
                  {typeof stars === "number" && stars > 0 && (
                    <span
                      className="text-muted-foreground flex items-center gap-1 font-mono text-[0.75rem]"
                      title={`${stars} stars on GitHub`}
                    >
                      <Star />
                      {compact.format(stars)}
                    </span>
                  )}
                </div>
                <p className="text-muted-foreground text-[0.8125rem]">
                  {mergedLabel(merged)}
                  {open > 0 && (
                    <span className="text-faint-foreground">
                      {" "}
                      · {open} open
                    </span>
                  )}
                  {contribution.archive && (
                    <span className="text-faint-foreground">
                      {" "}
                      · now closed source
                    </span>
                  )}
                </p>
              </a>
            </Reveal>
          )
        })}
      </ul>
      {more.length > 0 && (
        <Reveal className="mt-2">
          <details className="group/more rounded-2xl border">
            <summary className="hover:text-signal flex cursor-pointer list-none items-center justify-between gap-3 p-4 transition-colors [&::-webkit-details-marker]:hidden">
              <span className="font-medium">And {more.length} more</span>
              <span className="text-muted-foreground flex items-center gap-2 text-[0.8125rem]">
                {moreMerged} merged · {moreOpen} open
                <ChevronDownIcon
                  aria-hidden
                  className="size-4 transition-transform group-open/more:rotate-180"
                />
              </span>
            </summary>
            <ul className="border-t px-2 py-2">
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
                      className="hover:bg-foreground/[0.04] group flex items-center justify-between gap-3 rounded-xl px-2 py-2.5 transition-colors"
                    >
                      <span className="min-w-0 truncate text-[0.875rem]">
                        <span className="text-faint-foreground font-mono text-[0.6875rem]">
                          {owner}/
                        </span>
                        <span className="group-hover:text-signal transition-colors">
                          {name}
                        </span>
                      </span>
                      {merged > 0 ? (
                        <span className="text-muted-foreground shrink-0 font-mono text-[0.75rem]">
                          {merged} merged
                          {open > 0 && ` · ${open} open`}
                        </span>
                      ) : (
                        <span className="border-glass-border text-muted-foreground rounded-full border px-2 py-0.5 font-mono text-[0.625rem] uppercase tracking-wider">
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
