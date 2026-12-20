import { ArrowDownToLineIcon } from "lucide-react"

import { cn } from "@/lib/utils"

import { CoverFrame, LIFT } from "@/components/site/covers/cover-frame"

// The next three songs of the demo queue, each already saved on the device.
const UP_NEXT = [
  { title: "Ember fever mirror", time: "4:35" },
  { title: "Orbit quiet north", time: "4:38" },
  { title: "Velvet", time: "5:58" },
]

// Two audio decks: the waveform is drawn by the dither field, the idle deck
// starts 30 ms before the playing one ends. Square corners, like the player.
export function LodesongCover() {
  return (
    <CoverFrame label="gapless, two decks" field="lodesong">
      <div
        aria-hidden
        className="text-faint-foreground absolute inset-x-0 top-[52%] font-mono text-[max(1.9cqw,9px)] leading-none"
      >
        <span className="absolute left-[6cqw]">deck a · ember</span>
        <span className="text-signal-text absolute left-[60cqw] -translate-x-1/2">
          30 ms
        </span>
        <span className="absolute right-[6cqw]">deck b</span>
      </div>
      <ul
        aria-hidden
        className={cn(
          "border-foreground/15 bg-background/70 absolute inset-x-[6cqw] bottom-[6%] divide-y divide-[color:var(--glass-border)] border text-[max(2.2cqw,9px)] leading-none",
          LIFT
        )}
      >
        {UP_NEXT.map((song) => (
          <li
            key={song.title}
            className="flex items-center gap-[2cqw] px-[2cqw] py-[1.3cqw]"
          >
            <span className="bg-foreground/50 dither-50 size-[3.4cqw] shrink-0" />
            <span className="truncate">{song.title}</span>
            <ArrowDownToLineIcon className="text-faint-foreground ml-auto size-[2.4cqw] shrink-0" />
            <span className="text-faint-foreground font-mono">{song.time}</span>
          </li>
        ))}
      </ul>
    </CoverFrame>
  )
}
