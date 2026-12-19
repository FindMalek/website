import Image from "next/image"
import Link from "next/link"
import { allProjects } from "content-collections"
import { ArrowUpRightIcon, TrophyIcon } from "lucide-react"

import { siteConfig } from "@/config/site"
import { getResumeData } from "@/lib/get-resume-data"
import { getLiveTravel } from "@/lib/travel"

import { PronounceNameButton } from "@/components/app/pronounce-name-button"
import { HoverNote } from "@/components/site/hover-note"
import { LocalTime } from "@/components/site/local-time"
import { MessageBox } from "@/components/site/message-box"
import { NowStrip } from "@/components/site/now-strip"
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
]

const OSS_RANK_URL = "https://gitista.com/search/?country=TN&handle=FindMalek"

// "Monastir, Tunisia (Remote, open to relocation)" -> place + note
function splitLocation(location: string) {
  const match = location.match(/^(.*?)\s*\((.+)\)\s*$/)
  return match ? { place: match[1], note: match[2] } : { place: location }
}

export async function Intro() {
  const [resume, { location }] = await Promise.all([
    getResumeData(),
    getLiveTravel(),
  ])
  const { place, note } = splitLocation(resume.basics?.location ?? "")
  const school = resume.sections?.education?.items?.find(
    (item) => !item.hidden && item.school?.includes("ISIMM")
  )
  const schoolYears = school?.period?.match(/\d{4}/g)?.join("–")
  const homeLab = allProjects.find(
    (project) =>
      project.href === "/projects/homelab" && project.status !== "draft"
  )

  return (
    <section
      id="intro"
      className="scroll-mt-24 pb-6 pt-[clamp(9rem,26vh,14rem)]"
    >
      <Reveal>
        <div className="relative size-14">
          <svg
            aria-hidden
            viewBox="0 0 80 80"
            className="pointer-events-none absolute -inset-3 size-20 overflow-visible"
          >
            <g transform="rotate(-24 40 40)">
              <ellipse
                cx="40"
                cy="40"
                rx="38"
                ry="13"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.22"
              />
              <circle cx="76.5" cy="44" r="2.25" className="fill-signal" />
            </g>
          </svg>
          <Image
            src="/author.jpg"
            alt="Malek Gara-Hellal"
            width={112}
            height={112}
            priority
            className="ring-glass-border relative size-14 rounded-full object-cover ring-1"
          />
        </div>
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
          Senior full-stack engineer{place && " · "}
          {note ? (
            <HoverNote
              below
              label={
                <>
                  {place}
                  <span className="sr-only">, {note}</span>
                </>
              }
            >
              <span aria-hidden>{note}</span>
            </HoverNote>
          ) : (
            place
          )}
        </p>
        <p className="text-faint-foreground mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.8125rem]">
          <LocalTime timeZone={location.timeZone} />
          <a
            href={OSS_RANK_URL}
            target="_blank"
            rel="noreferrer"
            data-umami-event="oss-rank-click"
            className="hover:text-foreground group/rank inline-flex items-center gap-1.5 transition-colors"
          >
            <TrophyIcon aria-hidden className="size-3.5" />
            #1 open source contributor in Tunisia
            <ArrowUpRightIcon
              aria-hidden
              className="size-3 transition-transform group-hover/rank:-translate-y-px group-hover/rank:translate-x-px motion-reduce:transition-none"
            />
          </a>
        </p>
      </Reveal>

      <Reveal delay={0.08} className="mt-6">
        <NowStrip location={location} />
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
          I&apos;ve shipped production software since 2021, first{" "}
          {school ? (
            <HoverNote
              label="while studying"
              data-umami-event="bio-click"
              data-umami-event-target="studying"
            >
              <a
                href={school.website?.url || undefined}
                target="_blank"
                rel="noreferrer"
                data-umami-event="bio-click"
                data-umami-event-target="isimm"
                className="group/school flex items-start gap-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logos/isimm.webp"
                  alt=""
                  width={32}
                  height={32}
                  className="size-8 shrink-0 rounded-full bg-white"
                />
                <span className="block">
                  <span className="group-hover/school:decoration-current/60 underline-offset-3 block font-medium underline decoration-transparent transition-colors">
                    {school.school}
                  </span>
                  <span className="text-muted-foreground mt-0.5 block">
                    {school.degree}
                    {schoolYears && `, ${schoolYears}`}
                  </span>
                  <span className="text-muted-foreground block">
                    {school.grade}
                  </span>
                </span>
              </a>
            </HoverNote>
          ) : (
            "while studying"
          )}
          , full-time since 2024. I care about the parts nobody screenshots:
          typed boundaries, previews for every pull request, and a{" "}
          {homeLab ? (
            <Link
              href={homeLab.href}
              data-umami-event="bio-click"
              data-umami-event-target="home-lab"
              className="link-underline text-foreground"
            >
              home lab
            </Link>
          ) : (
            "home lab"
          )}{" "}
          that runs{" "}
          <Link
            href="/projects/lodesong"
            data-umami-event="bio-click"
            data-umami-event-target="music"
            className="link-underline text-foreground"
          >
            my music
          </Link>{" "}
          and my side projects.
        </p>
      </Reveal>

      <Reveal delay={0.2} className="mt-8">
        <MessageBox />
      </Reveal>

      <Reveal delay={0.25} className="mt-8">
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
