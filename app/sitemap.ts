import type { MetadataRoute } from "next"
import { allProjects, allWorks } from "content-collections"

import { siteConfig } from "@/config/site"
import { getVisiblePosts } from "@/lib/blog"

// lastModified comes from content dates only. The Docker build has no .git,
// and the build time would tell crawlers every page changed on each deploy,
// so pages without a content date leave it out.
export default function sitemap(): MetadataRoute.Sitemap {
  try {
    const posts = getVisiblePosts()
    const newestPost = posts
      .map((post) => post.updatedAt ?? post.publishedAt)
      .sort()
      .at(-1)

    return [
      {
        url: `${siteConfig.url}/`,
        changeFrequency: "weekly",
        priority: 1,
      },
      {
        url: `${siteConfig.url}/archive`,
        changeFrequency: "monthly",
        priority: 0.6,
      },
      ...[...allWorks, ...allProjects].map((entry) => ({
        url: `${siteConfig.url}${entry.href}`,
        lastModified: entry.updatedAt ?? entry.publishedAt,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
      {
        url: `${siteConfig.url}/blog`,
        lastModified: newestPost,
        changeFrequency: "weekly",
        priority: 0.8,
      },
      ...posts.map((post) => ({
        url: `${siteConfig.url}${post.href}`,
        lastModified: post.updatedAt ?? post.publishedAt,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
    ]
  } catch (error) {
    console.error("Error generating sitemap:", error)
    throw error
  }
}
