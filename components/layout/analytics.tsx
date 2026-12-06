import Script from "next/script"

import { env } from "@/env"

// Umami on the homelab. Renders nothing until both values are set at build.
export function Analytics() {
  if (!env.NEXT_PUBLIC_UMAMI_URL || !env.NEXT_PUBLIC_UMAMI_WEBSITE_ID) {
    return null
  }

  return (
    <Script
      src={`${env.NEXT_PUBLIC_UMAMI_URL}/script.js`}
      data-website-id={env.NEXT_PUBLIC_UMAMI_WEBSITE_ID}
      // Only the host this build is for counts: www in production, the
      // pr-N host on a preview (previews report to their own Umami site).
      data-domains={new URL(env.NEXT_PUBLIC_APP_URL).hostname}
      // Query strings (blog search, UTM tags) never reach Umami as page
      // views; referrers still record where visits came from.
      data-exclude-search="true"
      // Waits for the page to finish loading so it never takes bandwidth
      // from the page itself on a slow link.
      strategy="lazyOnload"
    />
  )
}
