import { CONTRIBUTIONS } from "@/config/consts"

import { Reveal } from "@/components/site/reveal"
import { Section } from "@/components/site/section"

function repoName(url: string) {
  const [owner, name] = url.replace("https://github.com/", "").split("/")
  return { owner, name }
}

export function OpenSourceSection() {
  const contributions = CONTRIBUTIONS.filter((c) => c.pullRequests.length > 0)

  return (
    <Section id="open-source" eyebrow="Open source" title="Contributing to">
      <ul className="grid gap-2 sm:grid-cols-2">
        {contributions.map((contribution) => {
          const { owner, name } = repoName(contribution.repo)
          const count = contribution.pullRequests.length
          return (
            <Reveal as="li" key={contribution.repo}>
              <a
                href={contribution.archive?.post ?? contribution.repo}
                target={contribution.archive?.post ? undefined : "_blank"}
                rel="noreferrer"
                className="hover:border-signal/40 group flex h-full flex-col justify-between gap-3 rounded-2xl border p-4 transition-colors"
              >
                <div>
                  <p className="text-faint-foreground font-mono text-[0.6875rem]">
                    {owner}/
                  </p>
                  <p className="group-hover:text-signal font-medium transition-colors">
                    {name}
                  </p>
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
