import { cn } from "@/lib/utils"

import { CoverFrame, LIFT } from "@/components/site/covers/cover-frame"

// The two examples from the case study, with the suggestion as ghost text,
// and the real top score for "gst" on the bar the guesswork field draws.
export function GuessworkCover() {
  return (
    <CoverFrame label="ranked by intent, not prefix" field="guesswork">
      <div aria-hidden className="font-mono leading-none tracking-tight">
        <p
          className={cn(
            "absolute left-[6cqw] top-[22%] whitespace-nowrap text-[9cqw] font-medium",
            LIFT
          )}
        >
          <span className="text-faint-foreground">❯ </span>
          gst
          <span className="bg-foreground inline-block h-[0.95em] w-[0.08em] translate-y-[0.12em]" />
          <span className="dither-50"> git status</span>
        </p>
        <p className="absolute left-[6cqw] top-[48%] whitespace-nowrap text-[max(3.4cqw,11px)]">
          <span className="text-faint-foreground">❯ </span>
          last 5 commits
          <span className="text-faint-foreground"> git log --oneline -5</span>
        </p>
        <p className="text-muted-foreground absolute inset-x-[6cqw] top-[66%] flex text-[max(2.2cqw,9px)]">
          gst · top score
          <span className="text-signal-text ml-auto">0.96</span>
        </p>
      </div>
    </CoverFrame>
  )
}
