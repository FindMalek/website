import { Intro } from "@/components/site/intro"
import { MessageBox } from "@/components/site/message-box"
import { OpenSourceSection } from "@/components/site/open-source"
import { ReadingSection } from "@/components/site/reading"
import { Section } from "@/components/site/section"
import { SelectedWorkSection } from "@/components/site/selected-work"
import { TrajectorySection } from "@/components/site/trajectory"
import { WritingSection } from "@/components/site/writing"

// The Writing list picks up scheduled posts on their date, see isPostLive.
export const revalidate = 3600

export default function Home() {
  return (
    <>
      <Intro />
      <SelectedWorkSection />
      <TrajectorySection />
      <WritingSection />
      <OpenSourceSection />
      <ReadingSection />
      <Section id="contact" eyebrow="Write to me">
        <MessageBox />
      </Section>
    </>
  )
}
