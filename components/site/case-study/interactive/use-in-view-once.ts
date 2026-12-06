"use client"

import { useEffect, useRef } from "react"

// Calls `onEnter` the first time the element is mostly on screen.
export function useInViewOnce<T extends Element>(onEnter: () => void) {
  const ref = useRef<T>(null)
  const callback = useRef(onEnter)

  useEffect(() => {
    callback.current = onEnter
  })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect()
          callback.current()
        }
      },
      { threshold: 0.45 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return ref
}
