import { allProjects, allWorks } from "content-collections"

import { siteConfig } from "@/config/site"
import { getVisiblePosts } from "@/lib/blog"

export const revalidate = 3600

export default async function sitemap() {
  try {
    const currentDate = new Date().toISOString()

    const baseUrls = [
      {
        url: `${siteConfig.url}/`,
        lastModified: currentDate,
        changeFrequency: "weekly",
        priority: 1,
      },
      {
        url: `${siteConfig.url}/archive`,
        lastModified: currentDate,
        changeFrequency: "monthly",
        priority: 0.6,
      },
      {
        url: `${siteConfig.url}/travel`,
        lastModified: currentDate,
        changeFrequency: "weekly",
        priority: 0.5,
      },
    ]

    const workUrls = allWorks.map((work) => ({
      url: `${siteConfig.url}${work.href}`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.7,
    }))

    const projectUrls = allProjects.map((project) => ({
      url: `${siteConfig.url}${project.href}`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.7,
    }))

    const blogUrls = [
      {
        url: `${siteConfig.url}/blog`,
        lastModified: currentDate,
        changeFrequency: "weekly",
        priority: 0.8,
      },
      ...getVisiblePosts().map((post) => ({
        url: `${siteConfig.url}${post.href}`,
        lastModified: post.updatedAt ?? post.publishedAt,
        changeFrequency: "monthly",
        priority: 0.7,
      })),
    ]

    return [...baseUrls, ...workUrls, ...projectUrls, ...blogUrls]
  } catch (error) {
    console.error("Error generating sitemap:", error)
    return []
  }
}
