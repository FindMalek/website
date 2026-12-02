"use client"

import { useEffect, useRef } from "react"

export function NightScenePlayer({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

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
