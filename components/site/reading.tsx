import { ReadingList } from "@/components/site/reading-list"
import { Reveal } from "@/components/site/reveal"
import { Section } from "@/components/site/section"

export function ReadingSection() {
  return (
    <Section id="reading" eyebrow="Reading">
      <Reveal>
        <ReadingList />
      </Reveal>
    </Section>
  )
}
