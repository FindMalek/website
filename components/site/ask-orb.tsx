import { useId } from "react"

import { cn } from "@/lib/utils"

// A tiny planet with a ring: the chat's mark in the dock.
export function AskOrb({ className }: { className?: string }) {
  const body = useId()
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      aria-hidden
      className={cn("shrink-0 overflow-visible", className)}
    >
      <defs>
        <radialGradient id={body} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="oklch(0.92 0.06 250)" />
          <stop offset="55%" stopColor="oklch(0.62 0.19 258)" />
          <stop offset="100%" stopColor="oklch(0.3 0.12 262)" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="7" fill={`url(#${body})`} />
      <g transform="rotate(-18 12 12)">
        <ellipse
          cx="12"
          cy="12"
          rx="11"
          ry="3.4"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.55"
          strokeWidth="1.2"
        />
      </g>
    </svg>
  )
}
