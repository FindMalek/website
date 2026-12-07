import { cn } from "@/lib/utils"

import { CoverFrame, LIFT } from "@/components/site/covers/cover-frame"

// A real code: it scans to https://ritorno.findmalek.engineer. Sunset Bay
// Resort is the demo hotel in the repo's seed.
const QR = [
  "11111110110110110111101111111",
  "10000010101001110110001000001",
  "10111010001010001100101011101",
  "10111010000011111101001011101",
  "10111010010110001111101011101",
  "10000010111000001101101000001",
  "11111110101010101010101111111",
  "00000000101001100001000000000",
  "00011010001101001111111100011",
  "01001000110111000011000100101",
  "01000011001000111011100011100",
  "10000101100010111010001100000",
  "10110110010110100101101001011",
  "01100000011110000101000011110",
  "01000011001000000100110111111",
  "10101101001111101110111101100",
  "11011011010001100101000111110",
  "00010000111001101010111000101",
  "10101010011011010100010101000",
  "00001000110011011110101110101",
  "01011111000111000100111111000",
  "00000000011000000001100010111",
  "11111110000111100101101010101",
  "10000010011111011100100010100",
  "10111010110001110110111110101",
  "10111010100100101010011011111",
  "10111010010000111100101001111",
  "10000010010001000100100010100",
  "11111110000011010110100111010",
]
const SIZE = QR.length
const FINDERS = [
  [0, 0],
  [SIZE - 7, 0],
  [0, SIZE - 7],
]
const inFinder = (x: number, y: number) =>
  FINDERS.some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7)

// Each module is a zero-length stroke with a round cap: a dot, like the grid.
const DOTS = QR.flatMap((row, y) =>
  [...row].flatMap((bit, x) =>
    bit === "1" && !inFinder(x, y) ? [`M${x + 0.5} ${y + 0.5}h0`] : []
  )
).join("")

const CHANNELS = [
  { name: "WhatsApp", on: true },
  { name: "Email", on: false },
]

export function RitornoCover() {
  return (
    <CoverFrame label="demo hotel · consent per channel" field="ritorno">
      <div
        aria-hidden
        className="bg-background absolute left-[6cqw] top-[18%] rounded-[2.4cqw] p-[2.2cqw] shadow-[0_20px_40px_-24px_rgb(0_0_0/0.5)]"
      >
        <p className="mb-[1.6cqw] text-center text-[max(2cqw,9px)] font-medium leading-none">
          Sunset Bay Resort
        </p>
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="text-foreground size-[32cqw]"
        >
          <path
            d={DOTS}
            stroke="currentColor"
            strokeWidth={0.82}
            strokeLinecap="round"
          />
          {FINDERS.map(([x, y]) => (
            <g key={`${x}-${y}`} fill="none" stroke="currentColor">
              <rect x={x + 0.5} y={y + 0.5} width={6} height={6} rx={1.6} />
              <rect
                x={x + 2}
                y={y + 2}
                width={3}
                height={3}
                rx={0.9}
                fill="currentColor"
                stroke="none"
              />
            </g>
          ))}
        </svg>
      </div>
      <ul
        aria-hidden
        className={cn(
          "absolute left-[52cqw] top-[38%] w-[40cqw] space-y-[2cqw] text-[max(2.6cqw,9px)] leading-none",
          LIFT
        )}
      >
        {CHANNELS.map((channel) => (
          <li
            key={channel.name}
            className="glass flex items-center justify-between rounded-[1.8cqw] px-[2.4cqw] py-[2cqw]"
          >
            {channel.name}
            <span
              className={cn(
                "flex h-[3.4cqw] w-[6cqw] items-center rounded-full p-[0.5cqw]",
                channel.on ? "bg-signal justify-end" : "bg-foreground/15"
              )}
            >
              <span className="bg-background size-[2.4cqw] rounded-full" />
            </span>
          </li>
        ))}
      </ul>
    </CoverFrame>
  )
}
