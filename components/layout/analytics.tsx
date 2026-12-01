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
      // Previews and local runs never count as visits.
      data-domains="www.malekgarahellal.com,malekgarahellal.com"
      strategy="afterInteractive"
    />
  )
}
