import Image from "next/image"

import { siteConfig } from "@/config/site"

import { PronounceNameButton } from "@/components/app/pronounce-name-button"
import { MessageBox } from "@/components/site/message-box"
import { Reveal } from "@/components/site/reveal"

const SHIPPED_FOR = [
  { name: "Jobflow", href: "https://jobflow.de" },
  { name: "Qorelo", href: "https://www.qorelo.com" },
  { name: "8Returns", href: "https://www.8returns.com" },
  { name: "Ceraghit", href: "/projects/ceraghit" },
]

const OPEN_SOURCE_PRS = [
  { name: "hevier", href: "https://github.com/hamzaamry/hevier" },
  { name: "Databuddy", href: "/blog/databuddy-what-i-built" },
  { name: "Midday", href: "https://github.com/midday-ai/midday" },
]

function Mark({ children }: { children: React.ReactNode }) {
  return <span className="mark-chip">{children}</span>
}

export function Intro() {
  return (
    <section
      id="intro"
      className="scroll-mt-24 pb-6 pt-[clamp(9rem,26vh,14rem)]"
    >
      <Reveal>
        <Image
          src="/author.jpg"
          alt="Malek Gara-Hellal"
          width={112}
          height={112}
          priority
          className="ring-glass-border size-14 rounded-2xl object-cover ring-1"
        />
      </Reveal>

      <Reveal delay={0.05} className="mt-6">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="font-display hero-name text-[2.75rem] leading-[0.95] tracking-[-0.015em]">
            {siteConfig.author.name}
          </h1>
          <span className="text-faint-foreground flex items-center gap-1.5 font-mono text-[0.75rem]">
            /ma·lek ga·ra hel·lal/
            <PronounceNameButton
              name={siteConfig.author.name}
              className="hover:text-signal"
            />
          </span>
        </div>
        <p className="text-muted-foreground mt-2 text-[0.9375rem]">
          Senior full-stack engineer · Monastir, Tunisia
        </p>
      </Reveal>

      <Reveal
        delay={0.1}
        className="text-foreground/85 mt-7 space-y-4 text-[1.0625rem] leading-[1.7]"
      >
        <p>
          I build AI products and the systems underneath them:{" "}
          <Mark>LLM pipelines with evals</Mark>, search, and the interfaces
          people actually use. Right now I&apos;m at{" "}
          <a
            href="https://jobflow.de"
            target="_blank"
            rel="noreferrer"
            className="link-underline text-foreground"
          >
            Jobflow
          </a>{" "}
          (Berlin, remote), turning recruiter conversations into confirmed
          interviews.
        </p>
        <p>
          I&apos;ve shipped production software since 2021, first while
          studying, full-time since 2024. I care about the parts nobody
          screenshots: <Mark>typed boundaries</Mark>, previews for every pull
          request, and a <Mark>home lab</Mark> that runs my music and my side
          projects.
        </p>
      </Reveal>

      <Reveal delay={0.2} className="mt-8">
        <MessageBox />
      </Reveal>

      <Reveal
        delay={0.25}
        className="mt-10 grid gap-6 sm:grid-cols-[auto_1fr] sm:gap-x-10"
      >
        {[
          { label: "Shipped code for", items: SHIPPED_FOR },
          { label: "Open source PRs to", items: OPEN_SOURCE_PRS },
        ].map((group) => (
          <div key={group.label}>
            <p className="eyebrow mb-3">{group.label}</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[0.8125rem]">
              {group.items.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    {...(item.href.startsWith("http")
                      ? { target: "_blank", rel: "noreferrer" }
                      : {})}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Reveal>
    </section>
  )
}
