"use client"

import { useEffect, useRef, useState } from "react"

import { track } from "@/lib/track"

import { Frame } from "./frame"

interface Line {
  prompt: string
  output?: string
}

type Status = "idle" | "thinking" | "ready" | "none" | "offline" | "busy"

const SAMPLES = ["gst", "last 5 commits", "pods", "install deps", "make coffee"]

// A real zsh-style prompt wired to guesswork's live ranking: type, and the
// model's pick shows as grey ghost text. Tab or → accepts it.
export function GuessTerminal() {
  const [input, setInput] = useState("")
  const [suggestion, setSuggestion] = useState<string | null>(null)
  const [score, setScore] = useState<number | null>(null)
  const [status, setStatus] = useState<Status>("idle")
  const [lines, setLines] = useState<Line[]>([
    {
      prompt: "",
      output:
        "guesswork demo · ranks a fixed sample history with the real model",
    },
  ])
  const inputRef = useRef<HTMLInputElement>(null)
  const request = useRef(0)

  useEffect(() => {
    const typed = input
    const id = ++request.current
    if (!typed.trim()) return
    const timer = setTimeout(async () => {
      setStatus("thinking")
      try {
        const response = await fetch("/api/guesswork", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ typed }),
        })
        const data = (await response.json()) as {
          ok: boolean
          reason?: string
          suggestion?: { command: string; score: number } | null
        }
        if (id !== request.current) return
        if (!data.ok) {
          setStatus(data.reason === "rate_limited" ? "busy" : "offline")
          setSuggestion(null)
          return
        }
        track("demo-guesswork", {
          matched: Boolean(data.suggestion),
          sample: SAMPLES.includes(typed),
        })
        setSuggestion(data.suggestion?.command ?? null)
        setScore(data.suggestion?.score ?? null)
        setStatus(data.suggestion ? "ready" : "none")
      } catch {
        if (id === request.current) setStatus("offline")
      }
    }, 280)
    return () => clearTimeout(timer)
  }, [input])

  const ghost =
    suggestion && suggestion.startsWith(input)
      ? suggestion.slice(input.length)
      : null

  const accept = () => {
    if (!suggestion) return
    setInput(suggestion)
    setStatus("idle")
  }

  const run = () => {
    if (!input.trim()) return
    setLines((current) => [
      ...current.slice(-6),
      { prompt: input, output: "(it's a demo, nothing runs)" },
    ])
    setInput("")
    setSuggestion(null)
    setStatus("idle")
  }

  return (
    <Frame
      caption="Live: every suggestion comes from the same ranking the plugin uses."
      hint="Type, then Tab"
    >
      <div
        className="bg-[#0b0d10] p-4 font-mono text-[0.8125rem] leading-relaxed text-[#d7dde5] sm:p-5"
        onClick={() => inputRef.current?.focus()}
      >
        <div className="mb-3 flex gap-1.5" aria-hidden>
          {["#ff5f57", "#febc2e", "#28c840"].map((color) => (
            <span
              key={color}
              className="size-2.5 rounded-full"
              style={{ background: color }}
            />
          ))}
        </div>
        {lines.map((line, i) => (
          <div key={i}>
            {line.prompt && (
              <p>
                <span className="text-[#7aa2f7]">~</span>{" "}
                <span className="text-[#9ece6a]">❯</span> {line.prompt}
              </p>
            )}
            {line.output && <p className="text-[#6b7280]">{line.output}</p>}
          </div>
        ))}
        <label className="flex items-center gap-2">
          <span className="text-[#7aa2f7]">~</span>
          <span className="text-[#9ece6a]">❯</span>
          <span className="relative min-w-0 flex-1">
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => {
                setInput(event.target.value)
                if (!event.target.value.trim()) {
                  setSuggestion(null)
                  setStatus("idle")
                }
              }}
              onKeyDown={(event) => {
                if (
                  (event.key === "Tab" || event.key === "ArrowRight") &&
                  ghost
                ) {
                  event.preventDefault()
                  accept()
                }
                if (event.key === "Enter") run()
              }}
              aria-label="Type a shell command"
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              className="w-full bg-transparent text-base text-[#d7dde5] caret-[#7aa2f7] outline-none sm:text-[0.8125rem]"
            />
            {ghost && (
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-0 flex items-center whitespace-pre text-base sm:text-[0.8125rem]"
              >
                <span className="invisible">{input}</span>
                <span className="text-[#4b5563]">{ghost}</span>
              </span>
            )}
          </span>
        </label>
        <p
          className="mt-3 min-h-5 text-[0.75rem] text-[#6b7280]"
          aria-live="polite"
        >
          {status === "thinking" && "ranking…"}
          {status === "ready" && suggestion && (
            <>
              Tab to accept <span className="text-[#c0caf5]">{suggestion}</span>
              {score !== null && ` · ${Math.round(score * 100)}% sure`}
            </>
          )}
          {status === "none" &&
            "nothing in the history fits, so it stays quiet"}
          {status === "offline" && "the live model isn't answering right now"}
          {status === "busy" &&
            "lots of people typing at once, give it a few seconds"}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {SAMPLES.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                setInput(sample)
                inputRef.current?.focus()
              }}
              className="rounded-full border border-white/10 px-2.5 py-1 text-[0.6875rem] text-[#9aa4b2] transition-colors hover:border-[#7aa2f7]/60 hover:text-white"
            >
              try “{sample}”
            </button>
          ))}
        </div>
      </div>
    </Frame>
  )
}
