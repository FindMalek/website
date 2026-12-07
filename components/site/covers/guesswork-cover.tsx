import { cn } from "@/lib/utils"

import { CoverFrame, LIFT } from "@/components/site/covers/cover-frame"

// From the case study: "gst" and the entry the model ranked first, then
// other commands from the same history. The guesswork field draws the bar
// beside each row, so the tops here match its 52% + 12% steps.
const RANKED = [
  "git status",
  "git log --oneline -5",
  "kubectl get pods -n staging",
]

export function GuessworkCover() {
  return (
    <CoverFrame label="ranked by intent, not prefix" field="guesswork">
      <div aria-hidden className="font-mono leading-none tracking-tight">
        <p
          className={cn(
            "absolute left-[6cqw] top-[26%] whitespace-nowrap text-[9cqw] font-medium",
            LIFT
          )}
        >
          <span className="text-faint-foreground">❯ </span>
          gst
          <span className="bg-foreground inline-block h-[0.95em] w-[0.08em] translate-y-[0.12em]" />
          <span className="dither-50"> git status</span>
        </p>
        {RANKED.map((command, k) => (
          <p
            key={command}
            style={{ top: `${52 + k * 12}%` }}
            className={cn(
              "absolute left-[8cqw] flex h-[8.5%] items-center text-[max(2.6cqw,10px)]",
              k === 0 ? "text-foreground" : "text-muted-foreground"
            )}
          >
            {command}
          </p>
        ))}
      </div>
    </CoverFrame>
  )
}
