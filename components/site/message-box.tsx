"use client"

import { useActionState, useState } from "react"
import { ArrowUpIcon, CalendarIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { BOOK_A_CALL_URL } from "@/config/links"
import { classify, mergePersona } from "@/lib/persona"
import { identify, track } from "@/lib/track"
import { cn } from "@/lib/utils"

import { sendMessage, type SendMessageState } from "@/actions/send-message"

const INITIAL: SendMessageState = { status: "idle" }

export function MessageBox() {
  const [message, setMessage] = useState("")
  const [email, setEmail] = useState("")
  const [state, action, pending] = useActionState(
    async (prev: SendMessageState, formData: FormData) => {
      const result = await sendMessage(prev, formData)
      const text = String(formData.get("message") ?? "")
      if (result.status === "sent") {
        const guess = classify(text)
        const { persona, changed } = mergePersona(guess)
        track("message-sent", { persona, guess })
        if (changed) identify({ persona, persona_source: "message-box" })
        setMessage("")
        setEmail("")
      } else if (result.status === "error") {
        track("message-error")
      }
      return result
    },
    INITIAL
  )
  const expanded = message.trim().length > 0

  return (
    <div className="glass rounded-2xl" data-message-box>
      <form action={action} className="p-2 pb-1.5">
        <div className="bg-background/60 dark:bg-background/40 has-[textarea:focus-visible]:outline-ring rounded-xl border has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-2">
          <label className="sr-only" htmlFor="message-box-text">
            Message
          </label>
          <textarea
            id="message-box-text"
            name="message"
            rows={expanded ? 3 : 2}
            maxLength={4000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell me what you're working on. I'll write back."
            className="placeholder:text-faint-foreground block w-full resize-none bg-transparent px-3.5 pt-3 text-base outline-none sm:text-[0.9375rem]"
          />
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden
            className="hidden"
          />
          <div className="flex items-center gap-2 px-2 pb-2">
            <AnimatePresence initial={false}>
              {expanded && (
                <motion.div
                  key="email"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  className="min-w-0 flex-1 overflow-hidden"
                >
                  <label className="sr-only" htmlFor="message-box-email">
                    Your email
                  </label>
                  <input
                    id="message-box-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email, so I can reply"
                    className="placeholder:text-faint-foreground h-8 w-full rounded-lg bg-transparent px-1.5 text-base outline-none sm:text-[0.8125rem]"
                  />
                </motion.div>
              )}
            </AnimatePresence>
            <button
              type="submit"
              disabled={!expanded || pending}
              aria-label="Send message"
              className={cn(
                "bg-foreground text-background ml-auto grid size-8 shrink-0 place-items-center rounded-full transition-all",
                "disabled:bg-foreground/15 disabled:text-muted-foreground",
                pending && "animate-pulse"
              )}
            >
              <ArrowUpIcon className="size-4" />
            </button>
          </div>
        </div>
      </form>

      <div className="flex items-center justify-between gap-3 px-4 pb-3 text-[0.75rem]">
        <p
          aria-live="polite"
          className={cn(
            state.status === "error"
              ? "text-destructive"
              : state.status === "sent"
                ? "text-signal"
                : "text-faint-foreground"
          )}
        >
          {state.status === "error"
            ? state.message
            : state.status === "sent"
              ? "Sent. I read every one and reply from my own inbox."
              : "This one reaches me, not the AI."}
        </p>
        <a
          href={BOOK_A_CALL_URL}
          target="_blank"
          rel="noreferrer"
          data-umami-event="contact-click"
          data-umami-event-target="Book a call"
          data-umami-event-from="message-box"
          className="text-muted-foreground hover:text-foreground flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap transition-colors"
        >
          <CalendarIcon className="size-3.5" aria-hidden />
          Book a call
        </a>
      </div>
    </div>
  )
}
