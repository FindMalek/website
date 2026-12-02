import { env } from "@/env"

import { BLOG_REPO_URL } from "@/lib/blog"

import { NowPlayingRow } from "@/components/site/now-playing-row"

interface LatestPull {
  number: number
  title: string
  url: string
  createdAt: string
}

const dateFormat = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
})

// The newest pull request on this site's repo, refreshed hourly; each one
// gets its own preview on the home lab.
async function getLatestPull(): Promise<LatestPull | null> {
  const repo = BLOG_REPO_URL.replace("https://github.com/", "")
  try {
    const response = await fetch(
      `https://api.github.com/repos/${repo}/pulls?state=all&sort=created&direction=desc&per_page=1`,
      {
        headers: env.GITHUB_TOKEN
          ? { Authorization: `token ${env.GITHUB_TOKEN}` }
          : undefined,
        next: { revalidate: 3600 },
      }
    )
    if (!response.ok) return null
    const [pull] = (await response.json()) as Array<{
      number: number
      title: string
      html_url: string
      created_at: string
    }>
    if (!pull) return null
    return {
      number: pull.number,
      // "feat(seo): structured data" -> "structured data"
      title: pull.title.replace(/^\w+(\([^)]*\))?!?:\s*/, ""),
      url: pull.html_url,
      createdAt: pull.created_at,
    }
  } catch {
    return null
  }
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <dt className="text-faint-foreground font-mono text-[0.6875rem] uppercase leading-6 tracking-[0.06em]">
      {children}
    </dt>
  )
}

export async function NowStrip() {
  const pull = await getLatestPull()

  return (
    <div className="border-glass-border bg-background/30 rounded-xl border px-3.5 py-2 text-[0.8125rem] backdrop-blur-[2px]">
      <div className="text-faint-foreground mb-0.5 flex items-center justify-between font-mono text-[0.6875rem] uppercase tracking-[0.06em]">
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="relative flex size-1.5">
            <span className="bg-signal absolute inset-0 rounded-full opacity-60 motion-safe:animate-ping" />
            <span className="bg-signal relative size-1.5 rounded-full" />
          </span>
          Now
        </span>
        <span>35.76° N 10.81° E</span>
      </div>
      <dl className="text-muted-foreground grid grid-cols-[4.5rem_1fr] gap-x-3">
        <Label>Shipping</Label>
        <dd className="leading-6">
          AI recruiting pipelines, with evals and tracing, at Jobflow
        </dd>
        <NowPlayingRow label="Playing" />
        <Label>Preview</Label>
        <dd className="leading-6">
          {pull ? (
            <a
              href={pull.url}
              target="_blank"
              rel="noreferrer"
              data-umami-event="now-click"
              data-umami-event-target="preview"
              className="hover:text-foreground transition-colors"
            >
              <span className="text-foreground font-mono tabular-nums">
                #{pull.number}
              </span>{" "}
              {pull.title}
              <span className="text-faint-foreground">
                {" "}
                · {dateFormat.format(new Date(pull.createdAt))}
              </span>
            </a>
          ) : (
            <a
              href={`${BLOG_REPO_URL}/pulls`}
              target="_blank"
              rel="noreferrer"
              className="hover:text-foreground transition-colors"
            >
              One for every pull request, on my home lab
            </a>
          )}
        </dd>
      </dl>
    </div>
  )
}
