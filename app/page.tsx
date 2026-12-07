import { GalaxyBanner } from "@/components/site/cosmos/galaxy-banner"
import { Intro } from "@/components/site/intro"
import { OpenSourceSection } from "@/components/site/open-source"
import { ReadingSection } from "@/components/site/reading"
import { SelectedWorkSection } from "@/components/site/selected-work"
import { TrajectorySection } from "@/components/site/trajectory"
import { WritingSection } from "@/components/site/writing"

export default function Home() {
  return (
    <>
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
