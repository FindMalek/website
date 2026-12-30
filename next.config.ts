import type { NextConfig } from "next";
import { createContentCollectionPlugin } from "@content-collections/next";

const nextConfig: NextConfig = {
  // Self-hosted on Dokploy: the Dockerfile ships only .next/standalone.
  output: "standalone",
  // The Dockerfile copies public/ itself; og-image's dynamic path would otherwise trace all of it in again.
  outputFileTracingExcludes: { "*": ["public/**"] },
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [16, 32, 40, 48, 64, 96, 128, 256],
    remotePatterns: [
      { protocol: "https", hostname: "www.findmalek.com" },
      { protocol: "https", hostname: "www.malekgarahellal.com" },
      { protocol: "https", hostname: "malek.engineer" },
      { protocol: "https", hostname: "image-cdn-fa.spotifycdn.com" },
      { protocol: "https", hostname: "image-cdn-ak.spotifycdn.co" },
      { protocol: "https", hostname: "image-cdn-ak.spotifycdn.com" },
      { protocol: "https", hostname: "mosaic.scdn.co" },
      { protocol: "https", hostname: "i.scdn.co" },
      { protocol: "https", hostname: "img.logo.dev" },
    ],
  },
  async headers() {
    // public/ filenames aren't hashed, so cache for a day and revalidate in the background.
    const assets = [
      {
        source:
          "/:dir(project|work|blog|about|logos|books|footer|favicons|clients|certificates|audio|signature)/:file(.+\\.(?:png|jpe?g|webp|avif|gif|svg|ico|mp3|mp4|webm))",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ]
    // PR previews build with SITE_NOINDEX=1 so search engines skip them.
    if (process.env.SITE_NOINDEX !== "1") return assets
    return [
      ...assets,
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
      // The short Databuddy posts were folded into sections of the hub post.
      ...Object.entries({
        "batching-clickhouse-queries-in-databuddy": "40-queries-for-one-dashboard",
        "a-discord-provider-for-databuddy-notifications": "a-discord-provider-and-the-6000-character-rule",
        "the-funnel-cache-that-never-invalidated": "the-funnel-cache-that-never-invalidated",
        "databuddy-typed-alarm-triggers": "alarms-that-could-never-fire",
        "tolerating-unreadable-dashboard-fingerprints": "dont-crash-the-api-because-a-proxy-sent-html",
      }).flatMap(([slug, anchor]) => [
        { source: `/blog/${slug}`, destination: `/blog/databuddy-what-i-built#${anchor}`, permanent: true },
        { source: `/blog/${slug}.md`, destination: "/blog/databuddy-what-i-built.md", permanent: true },
      ]),
      { source: "/work/function03-ux", destination: "/work/function03", permanent: true },
    ]
  },
};

const withPlugin = createContentCollectionPlugin({
  configPath: "./actions/content-collections.ts",
});
 
export default withPlugin(nextConfig);