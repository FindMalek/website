"use client"

import { useSyncExternalStore } from "react"
import { MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"
import { flushSync } from "react-dom"

import { track } from "@/lib/track"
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
    track("theme", { to: next })

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    if (!document.startViewTransition || reduceMotion) {
      setTheme(next)
      return
    }

    // Keyboard clicks report 0,0; grow from the button's centre instead.
    const rect = event.currentTarget.getBoundingClientRect()
    const fromPointer = event.clientX !== 0 || event.clientY !== 0
    const x = fromPointer ? event.clientX : rect.left + rect.width / 2
    const y = fromPointer ? event.clientY : rect.top + rect.height / 2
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
    <button
      type="button"
      aria-label="Dark theme"
      aria-pressed={current === "dark"}
      onClick={(event) => choose(current === "dark" ? "light" : "dark", event)}
      className={cn(
        "text-muted-foreground hover:text-foreground grid size-11 place-items-center rounded-full transition-colors",
        className
      )}
    >
      <SunIcon className="size-4 dark:hidden" aria-hidden />
      <MoonIcon className="hidden size-4 dark:block" aria-hidden />
    </button>
  )
}
