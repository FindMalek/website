import { CONTRIBUTIONS } from "@/config/consts"

import { Reveal } from "@/components/site/reveal"
import { Section } from "@/components/site/section"

import { getMultipleRepoInfo } from "@/actions/github"

function repoName(url: string) {
  const [owner, name] = url.replace("https://github.com/", "").split("/")
  return { owner, name }
}

const compact = new Intl.NumberFormat("en", { notation: "compact" })

function Star() {
  return (
    <span className="relative grid size-4 place-items-center" aria-hidden>
      <svg
        width="14"
        height="14"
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

export async function OpenSourceSection() {
  const contributions = CONTRIBUTIONS.filter((c) => c.pullRequests.length > 0)
  const infos = await getMultipleRepoInfo(contributions.map((c) => c.repo))
  const starsFor = (repo: string) =>
    infos.find((info) => info.url.toLowerCase() === repo.toLowerCase())?.stars

  return (
    <Section id="open-source" eyebrow="Open source">
      <ul className="grid gap-2 sm:grid-cols-2">
        {contributions.map((contribution) => {
          const { owner, name } = repoName(contribution.repo)
          const count = contribution.pullRequests.length
          const stars = starsFor(contribution.repo)
          return (
            <Reveal as="li" key={contribution.repo}>
              <a
                href={contribution.archive?.post ?? contribution.repo}
                target={contribution.archive?.post ? undefined : "_blank"}
                rel="noreferrer"
                data-umami-event="oss-click"
                data-umami-event-repo={name}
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
                  {count} {count === 1 ? "pull request" : "pull requests"}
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
    </Section>
  )
}
