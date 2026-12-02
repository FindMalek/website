import Image from "next/image"

// Jobflow's own look: its candidate-app blue, the white wordmark in the
// middle, and the real iOS app on the right (a task the AI created from a
// recruiter message, recorded on a preview with anonymized data).
export function JobflowCover() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#3532F9]">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(90%_80%_at_20%_10%,#5b58ff_0%,transparent_55%),radial-gradient(70%_70%_at_90%_100%,#1a1890_0%,transparent_60%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.12] [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:18px_18px]"
      />
      <div className="relative flex h-full items-center">
        <div className="flex w-[58%] items-center justify-center pl-[6%]">
          <Image
            src="/work/jobflow/wordmark-white.svg"
            alt="Jobflow"
            width={2681}
            height={599}
            className="h-auto w-[72%] drop-shadow-[0_6px_24px_rgb(0_0_0/0.25)]"
          />
        </div>
        <div className="relative flex w-[42%] justify-center self-end">
          <div className="relative w-[64%] translate-y-[14%] rotate-[-4deg] overflow-hidden rounded-[22px] border-[5px] border-[#121217] bg-[#121217] shadow-[0_30px_60px_-20px_rgb(0_0_0/0.55)]">
            <Image
              src="/work/jobflow/ios-task.webp"
              alt="Jobflow iOS app: a task the AI created from the recruiter's message"
              width={804}
              height={1748}
              sizes="(min-width: 680px) 180px, 30vw"
              className="h-auto w-full"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
