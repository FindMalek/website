"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { useReportWebVitals } from "next/web-vitals"
import { useChatActions } from "@/providers/chat-provider"

import { subscribeChatActivity } from "@/lib/chat-activity"
import { classify, mergePersona } from "@/lib/persona"
import { identify, track } from "@/lib/track"

const DEPTHS = [25, 50, 75, 100]

function lengthBucket(text: string) {
  const n = text.trim().length
  if (n < 20) return "short"
  if (n < 120) return "medium"
  return "long"
}

// Module scope so the hook registers its observers once, not per render.
function reportVital(metric: { name: string; value: number; rating?: string }) {
  track("web-vital", {
    name: metric.name,
    rating: metric.rating ?? "unknown",
    value: Math.round(
      metric.name === "CLS" ? metric.value * 1000 : metric.value
    ),
    page: window.location.pathname,
  })
}

// One place that turns what happens on the page into Umami events: chat
// turns (with a persona guess, never the text), tools the bot opened,
// scroll depth per page and Core Web Vitals.
export function Telemetry() {
  const pathname = usePathname()
  const { session } = useChatActions()
  const turn = useRef(0)
  const opened = useRef(false)
  const seenTools = useRef(new Set<string>())

  useReportWebVitals(reportVital)

  // The page they landed on and where they came from, once per session.
  useEffect(() => {
    try {
      if (sessionStorage.getItem("landed")) return
      sessionStorage.setItem("landed", "1")
    } catch {
      return
    }
    identify({
      landing: window.location.pathname,
      referrer: document.referrer
        ? new URL(document.referrer).hostname
        : "direct",
    })
  }, [])

  useEffect(() => {
    return subscribeChatActivity((activity) => {
      if (activity.type === "focus" && !opened.current) {
        opened.current = true
        track("chat-open", { page: window.location.pathname })
      }
      if (activity.type === "submit") {
        const text = activity.text
        turn.current += 1
        const guess = classify(text)
        const { persona, changed } = mergePersona(guess)
        track("chat-message", {
          persona,
          guess,
          turn: turn.current,
          length: lengthBucket(text),
          page: window.location.pathname,
        })
        if (changed) identify({ persona, persona_source: "chat" })
      }
    })
  }, [])

  // Each tool the bot opens (pricing, email, meeting, CV) counts once.
  // Read from the store directly, so streamed tokens never render this.
  useEffect(() => {
    const scan = () => {
      for (const message of session.get()?.messages ?? []) {
        // The server marks answers that came from the fallback model.
        const metadata = message.metadata
        if (
          typeof metadata === "object" &&
          metadata &&
          "fallback" in metadata &&
          metadata.fallback === true &&
          !seenTools.current.has(`fallback:${message.id}`)
        ) {
          seenTools.current.add(`fallback:${message.id}`)
          track("chat-fallback", { page: window.location.pathname })
        }
        for (const part of message.parts ?? []) {
          if (!part.type.startsWith("tool-")) continue
          const id =
            "toolCallId" in part
              ? String(part.toolCallId)
              : `${message.id}:${part.type}`
          if (seenTools.current.has(id)) continue
          seenTools.current.add(id)
          const tool = part.type.slice("tool-".length)
          track("chat-tool", { tool })
          if (tool.toLowerCase().includes("pricing")) {
            const { changed } = mergePersona("client")
            if (changed)
              identify({ persona: "client", persona_source: "chat-tool" })
          }
        }
      }
    }
    scan()
    return session.subscribe(scan)
  }, [session])

  useEffect(() => {
    const reached = new Set<number>()
    let raf = 0
    const measure = () => {
      raf = 0
      const doc = document.documentElement
      const scrollable = doc.scrollHeight - window.innerHeight
      if (scrollable <= 0) return
      const percent = (window.scrollY / scrollable) * 100
      for (const depth of DEPTHS) {
        if (percent >= depth - 1 && !reached.has(depth)) {
          reached.add(depth)
          track("scroll-depth", { page: pathname, depth })
        }
      }
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
    }
  }, [pathname])

  return null
}
