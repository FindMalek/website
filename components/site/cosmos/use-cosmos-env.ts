"use client"

import { useEffect, useState } from "react"

import { isConstrainedNetwork } from "@/lib/network"

// What every sky layer needs to know: dark or light, and whether to move.
// On Save-Data or a slow link the sky holds still like reduced motion.
export function useCosmosEnv() {
  const [dark, setDark] = useState(() =>
    typeof document === "undefined"
      ? true
      : document.documentElement.classList.contains("dark")
  )
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    const readTheme = () => setDark(root.classList.contains("dark"))
    readTheme()
    const observer = new MutationObserver(readTheme)
    observer.observe(root, { attributes: true, attributeFilter: ["class"] })

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    const readMotion = () =>
      setReduceMotion(motionQuery.matches || isConstrainedNetwork())
    readMotion()
    motionQuery.addEventListener("change", readMotion)

    return () => {
      observer.disconnect()
      motionQuery.removeEventListener("change", readMotion)
    }
  }, [])

  return { dark, reduceMotion }
}
