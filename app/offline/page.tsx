import type { Metadata } from "next"

import { Link } from "@/components/site/link"

export const metadata: Metadata = {
  title: "Offline",
  robots: { index: false },
}

// The service worker answers with this page when a page you never opened
// is asked for without a connection.
export default function OfflinePage() {
  return (
    <div className="pb-10 pt-32">
      <p className="eyebrow">Offline</p>
      <h1 className="font-display mt-3 text-[2.75rem] leading-none tracking-[-0.015em]">
        No connection
      </h1>
      <p className="text-muted-foreground mt-5 max-w-[34rem] text-[1.0625rem] leading-relaxed">
        This page isn&apos;t saved on your device yet. The pages you already
        opened here still work offline, starting with the{" "}
        <Link href="/" className="link-underline text-foreground">
          homepage
        </Link>
        .
      </p>
    </div>
  )
}
