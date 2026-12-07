import Image from "next/image"

import { cn } from "@/lib/utils"

import { CoverFrame, LIFT } from "@/components/site/covers/cover-frame"

// The recruiter's real message on the left, the pipeline as a stream, and
// the real iOS task it became (a preview with anonymized data), cropped to
// the task. Positions are in cqw so they line up with the jobflow field.
export function JobflowCover({ priority }: { priority: boolean }) {
  return (
    <CoverFrame label="recruiter message → task" field="jobflow">
      <div
        aria-hidden
        className="glass absolute left-[6cqw] top-1/2 w-[36cqw] -translate-y-1/2 rounded-[2.4cqw] rounded-bl-[0.6cqw] px-[2.6cqw] py-[2.2cqw] shadow-[0_20px_40px_-24px_rgb(0_0_0/0.5)]"
      >
        <p className="text-faint-foreground font-mono text-[max(1.5cqw,9px)] leading-none">
          recruiter
        </p>
        <p className="mt-[1.2cqw] text-[max(2.5cqw,11px)] font-medium leading-snug">
          let&apos;s meet at my office tomorrow at 9am
        </p>
      </div>
      <div
        className={cn(
          "@max-md:top-[48%] border-foreground/15 absolute bottom-[10%] left-[60cqw] top-[40%] w-[34cqw] overflow-hidden rounded-[2.6cqw] border shadow-[0_30px_60px_-24px_rgb(0_0_0/0.6)] [mask-image:linear-gradient(to_bottom,transparent,black_22%)]",
          LIFT
        )}
      >
        <Image
          src="/work/jobflow/ios-task.webp"
          alt="Jobflow iOS app: a task the AI created from the recruiter's message"
          width={804}
          height={1748}
          priority={priority}
          sizes="(min-width: 680px) 220px, 34vw"
          className="absolute bottom-0 h-auto w-full"
        />
      </div>
    </CoverFrame>
  )
}
