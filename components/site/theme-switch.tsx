"use client"

import { useSyncExternalStore } from "react"
import { MoonIcon, SunIcon } from "lucide-react"
import { motion } from "motion/react"
import { useTheme } from "next-themes"
import { flushSync } from "react-dom"

import { cn } from "@/lib/utils"

type Mode = "light" | "dark"

const subscribeNoop = () => () => {}

export function ThemeSwitch({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  )

  const current: Mode = mounted && resolvedTheme === "light" ? "light" : "dark"

  const choose = (next: Mode, event: React.MouseEvent<HTMLButtonElement>) => {
    if (next === current) return

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    if (!document.startViewTransition || reduceMotion) {
      setTheme(next)
      return
    }

    const { clientX: x, clientY: y } = event
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    )
    const root = document.documentElement
    root.style.setProperty("--reveal-x", `${x}px`)
    root.style.setProperty("--reveal-y", `${y}px`)
    root.style.setProperty("--reveal-r", `${radius}px`)

    document.startViewTransition(() => {
      flushSync(() => setTheme(next))
    })
  }

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className={cn(
        "glass flex items-center gap-0.5 rounded-full p-1",
        className
      )}
    >
      {(
        [
          { mode: "light", label: "Light", Icon: SunIcon },
          { mode: "dark", label: "Dark", Icon: MoonIcon },
        ] as const
      ).map(({ mode, label, Icon }) => {
        const selected = mounted && current === mode
        return (
          <button
            key={mode}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={label}
            onClick={(event) => choose(mode, event)}
            className={cn(
              "relative grid size-7 place-items-center rounded-full transition-colors",
              selected
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {selected && (
              <motion.span
                layoutId="theme-switch-pill"
                className="bg-foreground/10 absolute inset-0 rounded-full"
                transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
              />
            )}
            <Icon className="relative size-3.5" aria-hidden />
          </button>
        )
      })}
    </div>
  )
}
