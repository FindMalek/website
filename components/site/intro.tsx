import Image from "next/image"

import { siteConfig } from "@/config/site"

import { PronounceNameButton } from "@/components/app/pronounce-name-button"
import { CopyEmail } from "@/components/site/copy-email"
import { MessageBox } from "@/components/site/message-box"
import { Reveal } from "@/components/site/reveal"

const SHIPPED_FOR = [
  "Jobflow",
  "Qorelo",
  "8Returns",
  "Ceraghit",
  "Databuddy",
  "Midday",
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
          in Berlin, turning recruiter conversations into confirmed interviews.
        </p>
        <p>
          I&apos;ve shipped production software since 2021, first while
          studying, full-time since 2024. I care about the parts nobody
          screenshots: <Mark>typed boundaries</Mark>, previews for every pull
          request, and a <Mark>home lab</Mark> that runs my music and my side
          projects.
        </p>
      </Reveal>

      <Reveal
        delay={0.15}
        className="text-muted-foreground mt-6 flex flex-wrap items-center gap-x-1 gap-y-1 text-[0.875rem]"
      >
        {[
          { label: "GitHub", href: siteConfig.links.github },
          { label: "LinkedIn", href: siteConfig.links.linkedin },
          { label: "X", href: siteConfig.links.twitter },
        ].map((link) => (
          <span key={link.label} className="flex items-center gap-1">
            <a
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="hover:text-foreground transition-colors"
            >
              {link.label}
            </a>
            <span aria-hidden className="text-faint-foreground px-1">
              ·
            </span>
          </span>
        ))}
        <CopyEmail email={siteConfig.author.email} />
      </Reveal>

      <Reveal delay={0.2} className="mt-8">
        <MessageBox />
      </Reveal>

      <Reveal delay={0.25} className="mt-10">
        <p className="eyebrow mb-3">Shipped code for</p>
        <ul className="text-faint-foreground flex flex-wrap gap-x-6 gap-y-2 font-mono text-[0.8125rem]">
          {SHIPPED_FOR.map((name) => (
            <li key={name} className="hover:text-foreground transition-colors">
              {name}
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  )
}
