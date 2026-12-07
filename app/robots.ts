import { MetadataRoute } from "next"

import { env } from "@/env"

import { siteConfig } from "@/config/site"

export default function robots(): MetadataRoute.Robots {
  if (env.SITE_NOINDEX === "1") {
    return { rules: { userAgent: "*", disallow: "/" } }
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  }
}
