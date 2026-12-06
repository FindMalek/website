import type { NextConfig } from "next";
import { createContentCollectionPlugin } from "@content-collections/next";

const nextConfig: NextConfig = {
  // Self-hosted on Dokploy: the Dockerfile ships only .next/standalone.
  output: "standalone",
  // The Dockerfile copies public/ itself; og-image's dynamic path would otherwise trace all of it in again.
  outputFileTracingExcludes: { "*": ["public/**"] },
  images: {
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [16, 32, 40, 48, 64, 96, 128, 256],
    remotePatterns: [
      { protocol: "https", hostname: "www.findmalek.com" },
      { protocol: "https", hostname: "www.malekgarahellal.com" },
      { protocol: "https", hostname: "image-cdn-fa.spotifycdn.com" },
      { protocol: "https", hostname: "image-cdn-ak.spotifycdn.co" },
      { protocol: "https", hostname: "image-cdn-ak.spotifycdn.com" },
      { protocol: "https", hostname: "mosaic.scdn.co" },
      { protocol: "https", hostname: "i.scdn.co" },
      { protocol: "https", hostname: "img.logo.dev" },
    ],
  },
  // PR previews build with SITE_NOINDEX=1 so search engines skip them.
  async headers() {
    if (process.env.SITE_NOINDEX !== "1") return []
    return [
      {
        source: "/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ]
  },
  async rewrites() {
    return [{ source: "/blog/:slug.md", destination: "/blog/:slug/md" }]
  },
  async redirects() {
    return [
      { source: "/work", destination: "/#work", permanent: true },
      { source: "/projects", destination: "/archive", permanent: true },
      { source: "/stack", destination: "/", permanent: true },
      { source: "/about", destination: "/#intro", permanent: true },
      { source: "/contact", destination: "/", permanent: true },
      { source: "/resume", destination: "/cv.pdf", permanent: true },
      { source: "/projects/keep-player", destination: "/projects/lodesong", permanent: true },
      { source: "/projects/spammerjs", destination: "/archive", permanent: true },
    ]
  },
};

const withPlugin = createContentCollectionPlugin({
  configPath: "./actions/content-collections.ts",
});
 
export default withPlugin(nextConfig);