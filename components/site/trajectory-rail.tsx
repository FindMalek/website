"use client"

import { useEffect, useRef } from "react"

// A blue star travels down the timeline with the reader. It sits on the
// line where the middle of the screen is, the line fills behind it, and
// each role's marker lights up once the star has passed it.
export function TrajectoryRail({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0

    const update = () => {
      raf = 0
      const rect = el.getBoundingClientRect()
      const anchor = window.innerHeight * 0.5
      const progress = Math.min(
        1,
        Math.max(0, (anchor - rect.top) / Math.max(1, rect.height))
      )
      el.style.setProperty("--rail", String(progress))
      const reached = progress * rect.height
      el.querySelectorAll<HTMLElement>("[data-rail-item]").forEach((item) => {
        item.toggleAttribute("data-lit", item.offsetTop + 8 <= reached)
      })
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [])

  return (
    <div
      ref={ref}
      className="trajectory-rail relative"
      style={{ "--rail": 0 } as React.CSSProperties}
    >
      <span
        aria-hidden
        className="bg-glass-border absolute bottom-3 left-[5px] top-2 w-px"
      />
      <span
        aria-hidden
        className="bg-signal absolute left-[5px] top-2 w-px origin-top"
        style={{ height: "calc((100% - 1.25rem) * var(--rail))" }}
      />
      <span
        aria-hidden
        className="bg-signal absolute left-[5px] z-10 size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_0_0_4px_var(--signal-soft),0_0_18px_var(--signal)]"
        style={{
          top: "calc(0.5rem + (100% - 1.25rem) * var(--rail))",
          marginLeft: "0.5px",
        }}
      />
      {children}
    </div>
  )
}
