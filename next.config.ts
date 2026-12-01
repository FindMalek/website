import type { NextConfig } from "next";
import { createContentCollectionPlugin } from "@content-collections/next";

const nextConfig: NextConfig = {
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
  async rewrites() {
    return [{ source: "/blog/:slug.md", destination: "/blog/:slug/md" }]
  },
  async redirects() {
    return [
      { source: "/work", destination: "/#work", permanent: true },
      { source: "/projects", destination: "/#projects", permanent: true },
      { source: "/stack", destination: "/#stack", permanent: true },
      { source: "/about", destination: "/#about", permanent: true },
      { source: "/contact", destination: "/", permanent: true },
      { source: "/resume", destination: "/cv.pdf", permanent: true },
      { source: "/projects/keep-player", destination: "/projects/lodesong", permanent: true },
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
    ]
  },
};

const withPlugin = createContentCollectionPlugin({
  configPath: "./actions/content-collections.ts",
});
 
export default withPlugin(nextConfig);