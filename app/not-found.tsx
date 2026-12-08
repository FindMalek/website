import type { Metadata } from "next"

import { NotFoundLinks } from "@/components/site/not-found-links"
import { Reveal } from "@/components/site/reveal"

export const metadata: Metadata = {
  title: "Not found",
}

export default function NotFound() {
  return (
    <div className="pb-16 pt-32">
      <Reveal>
        <p className="eyebrow">404</p>
        <h1 className="font-display mt-3 text-[2.75rem] leading-none tracking-[-0.015em]">
          Nothing here
        </h1>
        <p className="text-muted-foreground mt-5 max-w-[34rem] text-[1.0625rem] leading-relaxed">
          I couldn&apos;t find that page. It may have moved, or the link has a
          typo.
        </p>
      </Reveal>

      <Reveal delay={0.08} className="mt-10">
        <NotFoundLinks />
      </Reveal>
    </div>
  )
}
