import Image from "next/image"

import { siteConfig } from "@/config/site"

import { PronounceNameButton } from "@/components/app/pronounce-name-button"
import { MessageBox } from "@/components/site/message-box"
import { Reveal } from "@/components/site/reveal"
import { Marquee } from "@/components/ui/marquee"

const SHIPPED_FOR = [
  { name: "Jobflow", href: "https://jobflow.de", logo: "/work/jobflow.svg" },
  { name: "Qorelo", href: "https://www.qorelo.com", logo: "/work/qtech.svg" },
  {
    name: "8Returns",
    href: "https://www.8returns.com",
    logo: "/work/8returns.webp",
  },
  {
    name: "Ceraghit",
    href: "https://ceraghit.com",
    logo: "/work/ceraghit.webp",
  },
  {
    name: "Databuddy",
    href: "https://www.databuddy.cc",
    logo: "/logos/databuddy.png",
  },
  { name: "Midday", href: "https://midday.ai", logo: "/logos/midday.png" },
]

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
          <h1 className="hero-name text-[1.625rem] font-semibold leading-tight tracking-[-0.02em]">
            {siteConfig.author.name}
          </h1>
          <span className="text-faint-foreground flex items-center gap-1.5 text-[0.8125rem]">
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
        className="text-muted-foreground mt-6 space-y-4 text-[0.9375rem] leading-[1.7]"
      >
        <p>
          I build AI products and the systems underneath them: LLM pipelines
          with evals, search, and the interfaces people actually use. Right now
          I&apos;m at{" "}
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
          screenshots: typed boundaries, previews for every pull request, and a
          home lab that runs my music and my side projects.
        </p>
      </Reveal>

      <Reveal delay={0.2} className="mt-8">
        <MessageBox />
      </Reveal>

      <Reveal delay={0.25} className="mt-10">
        <p className="eyebrow mb-3">Shipped code for</p>
        <div className="-mx-5 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] motion-reduce:hidden sm:mx-0">
          <Marquee
            pauseOnHover
            repeat={3}
            className="p-0 [--duration:28s] [--gap:0.5rem]"
          >
            {SHIPPED_FOR.map((item) => (
              <a
                key={item.name}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                data-umami-event="logo-click"
                data-umami-event-target={item.name}
                className="border-glass-border text-muted-foreground hover:text-foreground hover:border-signal/40 group/logo flex h-10 shrink-0 items-center gap-2.5 rounded-full border py-1 pl-1 pr-4 text-[0.875rem] transition-colors"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.logo}
                  alt=""
                  width={28}
                  height={28}
                  loading="lazy"
                  className="size-7 rounded-full bg-white object-contain p-[3px] grayscale transition-[filter] group-hover/logo:grayscale-0"
                />
                {item.name}
              </a>
            ))}
          </Marquee>
        </div>
        {/* Reduced motion: the same logos, wrapped, all visible. */}
        <ul className="hidden flex-wrap gap-2 motion-reduce:flex">
          {SHIPPED_FOR.map((item) => (
            <li key={item.name}>
              <a
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="border-glass-border text-muted-foreground hover:text-foreground flex h-10 items-center gap-2.5 rounded-full border py-1 pl-1 pr-4 text-[0.875rem]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.logo}
                  alt=""
                  width={28}
                  height={28}
                  loading="lazy"
                  className="size-7 rounded-full bg-white object-contain p-[3px]"
                />
                {item.name}
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  )
}
