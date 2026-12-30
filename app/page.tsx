import type { Metadata } from "next"

import { getProfilePageJsonLd } from "@/lib/structured-data"

import { JsonLd } from "@/components/app/json-ld"
import { GalaxyBanner } from "@/components/site/cosmos/galaxy-banner"
import { Intro } from "@/components/site/intro"
import { OpenSourceSection } from "@/components/site/open-source"
import { ReadingSection } from "@/components/site/reading"
import { SelectedWorkSection } from "@/components/site/selected-work"
import { TrajectorySection } from "@/components/site/trajectory"
import { WritingSection } from "@/components/site/writing"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

export default function Home() {
  return (
    <>
      <JsonLd data={getProfilePageJsonLd()} />
      <GalaxyBanner />
      <Intro />
      <SelectedWorkSection />
      <TrajectorySection />
      <WritingSection />
      <OpenSourceSection />
      <ReadingSection />
    </>
  )
}
