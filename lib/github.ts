import "server-only"

import { env } from "@/env"
import { Contribution, OpenSourceProject, PullRequestCounts } from "@/types"

import { GITHUB_HANDLE, LANGUAGES_COLORS } from "@/config/consts"

interface PullRequestSearchItem {
  repository_url: string
  state: "open" | "closed"
  pull_request?: { merged_at: string | null }
}

interface GraphQLError {
  type: string
  path: string[]
  extensions: Record<string, unknown>
  locations: Array<Record<string, unknown>>
  message: string
}

export async function getRepoInfo(
  repoUrl: string
): Promise<OpenSourceProject | null> {
  try {
    const urlParts = repoUrl.split("/")
    const owner = urlParts[urlParts.length - 2]
    const repo = urlParts[urlParts.length - 1]

    const apiUrl = `https://api.github.com/repos/${owner}/${repo}`
    const response = await fetch(apiUrl, {
      // Unauthenticated works for public repos, at a lower rate limit.
      headers: env.GITHUB_TOKEN
        ? { Authorization: `token ${env.GITHUB_TOKEN}` }
        : undefined,
      next: { revalidate: 3600 }, // Cache responses for 1 hour (3600 seconds)
      signal: AbortSignal.timeout(8000),
    })

    if (!response.ok) {
      throw new Error(
        `${response.status} Network response was not ok: ${apiUrl}`,
        {
          cause: response,
        }
      )
    }

    const repoData = await response.json()

    const repoInfo: OpenSourceProject = {
      name: repoData.name,
      description: repoData.description,
      stars: repoData.stargazers_count,
      language: repoData.language || null,
      languageColor: repoData.language
        ? LANGUAGES_COLORS[repoData.language as keyof typeof LANGUAGES_COLORS]
        : "#701516",
      url: repoData.html_url,
    }

    return repoInfo
  } catch (error) {
    // Handled: the caller falls back to an empty/partial project list, so
    // this doesn't need to surface as a "Console Error" in Next's overlay.
    console.warn(
      "Error fetching repository info:",
      error instanceof Error ? error.message : error
    )
    return null
  }
}

// Modified function using GraphQL API to handle forbidden repositories
export async function getMultipleRepoInfo(
  repoUrls: string[]
): Promise<OpenSourceProject[]> {
  if (!repoUrls || repoUrls.length === 0) {
    return []
  }

  // GraphQL needs a token; without one go straight to the REST fallback.
  if (!env.GITHUB_TOKEN) {
    const results = await Promise.all(repoUrls.map(getRepoInfo))
    return results.filter((repo): repo is OpenSourceProject => repo !== null)
  }

  // First try using GraphQL for all repositories
  try {
    const repoDetails = repoUrls.map((url, index) => {
      const parts = url.split("/")
      const owner = parts[parts.length - 2]
      const repo = parts[parts.length - 1]
      return { alias: `repo${index}`, owner, repo, url }
    })

    const query = `
      query {
        ${repoDetails
          .map(
            ({ alias, owner, repo }) => `
          ${alias}: repository(owner: "${owner}", name: "${repo}") {
            name
            description
            stargazerCount
            primaryLanguage {
              name
              color
            }
            url
          }
        `
          )
          .join("\n")}
      }
    `

    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `bearer ${env.GITHUB_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
      next: { revalidate: 3600 }, // Cache responses for 1 hour
      signal: AbortSignal.timeout(8000),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(
        `${response.status} Network response was not ok: ${errorText}`
      )
    }

    const jsonResponse = await response.json()
    const data = jsonResponse.data || {}

    // Identify accessible and forbidden repositories
    const accessibleRepos: OpenSourceProject[] = []
    const forbiddenRepos: Array<{ owner: string; repo: string; url: string }> =
      []

    if (jsonResponse.errors) {
      console.warn("GraphQL Errors:", jsonResponse.errors)

      // Track repositories with access errors
      jsonResponse.errors.forEach((error: GraphQLError) => {
        if (error.type === "FORBIDDEN" && error.path && error.path[0]) {
          const aliasWithError = error.path[0]
          const repoInfo = repoDetails.find((r) => r.alias === aliasWithError)
          if (repoInfo) {
            forbiddenRepos.push({
              owner: repoInfo.owner,
              repo: repoInfo.repo,
              url: repoInfo.url,
            })
          }
        }
      })
    }

    // Process successful responses
    repoDetails.forEach(({ alias }) => {
      const repoData = data[alias]
      if (!repoData) return // Skip if no data (likely forbidden)

      accessibleRepos.push({
        name: repoData.name,
        description: repoData.description,
        stars: repoData.stargazerCount,
        language: repoData.primaryLanguage?.name || null,
        languageColor:
          repoData.primaryLanguage?.color ||
          (repoData.primaryLanguage?.name
            ? LANGUAGES_COLORS[
                repoData.primaryLanguage.name as keyof typeof LANGUAGES_COLORS
              ]
            : null) ||
          "#701516",
        url: repoData.url,
      })
    })

    // Fetch forbidden repositories individually using REST API as fallback
    if (forbiddenRepos.length > 0) {
      console.log(
        `Trying to fetch ${forbiddenRepos.length} forbidden repositories using REST API as fallback`
      )

      const fallbackResults = await Promise.allSettled(
        forbiddenRepos.map(async ({ url }) => getRepoInfo(url))
      )

      fallbackResults.forEach((result) => {
        if (result.status === "fulfilled" && result.value) {
          accessibleRepos.push(result.value)
        }
      })
    }

    return accessibleRepos
  } catch (error) {
    // Handled: falls through to the REST fallback below, so this doesn't
    // need to surface as a "Console Error" in Next's overlay.
    console.warn(
      "Error in GraphQL request, falling back to REST API:",
      error instanceof Error ? error.message : error
    )

    // If GraphQL completely fails, fall back to REST API for all repositories
    const results = await Promise.allSettled(repoUrls.map(getRepoInfo))
    return results
      .filter(
        (result): result is PromiseFulfilledResult<OpenSourceProject> =>
          result.status === "fulfilled" && result.value !== null
      )
      .map((result) => result.value)
  }
}

// One search for every repo keeps unauthenticated builds under the search
// rate limit. Keys are lowercase `owner/name`.
export async function getPullRequestCounts(
  author: string,
  repoUrls: string[]
): Promise<Record<string, PullRequestCounts>> {
  if (repoUrls.length === 0) return {}

  const query = [
    "is:pr",
    `author:${author}`,
    ...repoUrls.map((url) => `repo:${url.replace("https://github.com/", "")}`),
  ].join(" ")
  const apiUrl = `https://api.github.com/search/issues?${new URLSearchParams({ q: query, per_page: "100" })}`

  try {
    const response = await fetch(apiUrl, {
      headers: env.GITHUB_TOKEN
        ? { Authorization: `token ${env.GITHUB_TOKEN}` }
        : undefined,
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) {
      throw new Error(`${response.status} Network response was not ok`)
    }

    const data: {
      total_count: number
      incomplete_results: boolean
      items: PullRequestSearchItem[]
    } = await response.json()
    if (data.incomplete_results) {
      throw new Error("GitHub search timed out and returned partial results")
    }
    if (data.total_count > data.items.length) {
      throw new Error(
        `Search found ${data.total_count} pull requests, more than one page of ${data.items.length}`
      )
    }

    const counts: Record<string, PullRequestCounts> = {}
    for (const item of data.items) {
      const merged = Boolean(item.pull_request?.merged_at)
      if (!merged && item.state !== "open") continue
      const repo = item.repository_url
        .replace("https://api.github.com/repos/", "")
        .toLowerCase()
      counts[repo] ??= { merged: 0, open: 0 }
      counts[repo][merged ? "merged" : "open"]++
    }
    return counts
  } catch (error) {
    // Handled: the section falls back to the hand-written PR lists.
    console.warn(
      "Error fetching pull request counts:",
      error instanceof Error ? error.message : error
    )
    return {}
  }
}

// Live counts where GitHub search can see the repo, else the hand-written list.
export async function getContributionCounts(contributions: Contribution[]) {
  const fetched = await getPullRequestCounts(
    GITHUB_HANDLE,
    contributions.filter((c) => !c.href && !c.archive).map((c) => c.repo)
  )
  return (contribution: Contribution): PullRequestCounts => {
    const key = contribution.repo
      .replace("https://github.com/", "")
      .toLowerCase()
    if (fetched[key]) return fetched[key]
    const open = contribution.pullRequests.filter((pr) => pr.open).length
    return { merged: contribution.pullRequests.length - open, open }
  }
}
