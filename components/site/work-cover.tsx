import Image from "next/image"

import type { CoverTone, SelectedWork } from "@/config/selected-work"

import { JobflowCover } from "@/components/site/jobflow-cover"

function Backdrop({ tone }: { tone: CoverTone }) {
  return (
    <>
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundColor: tone.base,
          backgroundImage: `radial-gradient(90% 80% at 20% 10%, ${tone.light} 0%, transparent 55%), radial-gradient(70% 70% at 90% 100%, ${tone.dark} 0%, transparent 60%)`,
        }}
      />
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.12] [background-size:18px_18px]"
        style={{
          backgroundImage: `radial-gradient(${tone.ink} 1px, transparent 1px)`,
        }}
      />
    </>
  )
}

// Lines from the recorded guesswork demo: what was typed, then the
// suggestion it ranked, greyed out like the shell shows it.
const TERMINAL = [
  { typed: "gst", suggestion: "git status" },
  { typed: "git status", output: ["On branch master", "nothing to commit, working tree clean"] },
  { typed: "last 5 commits", suggestion: "git log --oneline -5" },
]

function Terminal() {
  return (
    <div className="absolute left-1/2 top-[13%] w-[88%] -translate-x-1/2 rotate-[-2deg] overflow-hidden rounded-[14px] border-[4px] border-[#121217] bg-[#161616] shadow-[0_30px_60px_-20px_rgb(0_0_0/0.55)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 motion-reduce:transition-none">
      <div className="flex gap-1.5 px-3 pt-2.5" aria-hidden>
        {[0, 1, 2].map((dot) => (
          <span key={dot} className="size-2 rounded-full bg-white/15" />
        ))}
      </div>
      <div className="space-y-[0.4em] px-[5cqw] pb-[14cqw] pt-[3cqw] font-mono text-[2.8cqw] leading-snug text-white/90">
        {TERMINAL.map((line) => (
          <div key={line.typed}>
            <p>
              <span className="text-[#f0862a]">~ ❯ </span>
              {line.typed}
              {line.suggestion && (
                <span className="text-white/40"> → {line.suggestion}</span>
              )}
            </p>
            {line.output?.map((out) => (
              <p key={out} className="text-white/70">
                {out}
              </p>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export function WorkCover({
  cover,
  priority = false,
}: {
  cover: SelectedWork["cover"]
  priority?: boolean
}) {
  if (cover.kind === "jobflow") return <JobflowCover />

  return (
    <div className="@container relative h-full w-full overflow-hidden">
      <Backdrop tone={cover.tone} />
      {cover.kind === "terminal" ? (
        <Terminal />
      ) : (
        <div className="absolute left-1/2 top-[11%] w-[52%] -translate-x-1/2 rotate-[-4deg] overflow-hidden rounded-[20px] border-[5px] border-[#121217] bg-[#121217] shadow-[0_30px_60px_-20px_rgb(0_0_0/0.55)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 motion-reduce:transition-none">
          <Image
            src={cover.src}
            alt={cover.alt}
            width={cover.width}
            height={cover.height}
            priority={priority}
            sizes="(min-width: 680px) 190px, 60vw"
            className="h-auto w-full"
          />
        </div>
      )}
    </div>
  )
}
