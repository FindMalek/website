"use client"

import { useEffect, useRef } from "react"
import { useMotionValueEvent, useScroll } from "motion/react"

export function NightScenePlayer({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end end"],
  })

  // Written straight to a CSS variable so the server render and the
  // reduced-motion still both show the ground fully risen.
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    ref.current?.style.setProperty("--rise", progress.toFixed(3))
  })

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver((entries) => {
      node.toggleAttribute(
        "data-run",
        entries[entries.length - 1].isIntersecting
      )
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className="night-scene">
      {children}
    </div>
  )
}
