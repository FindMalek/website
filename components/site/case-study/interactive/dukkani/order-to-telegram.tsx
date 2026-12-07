"use client"

import { useEffect, useRef, useState } from "react"
import { CheckIcon, LoaderIcon, RotateCcwIcon, SendIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

import { Frame } from "../frame"
import { useInViewOnce } from "../use-in-view-once"

type Mode = "telegram" | "email" | "unlinked"

const MODES: { id: Mode; label: string }[] = [
  { id: "telegram", label: "Telegram" },
  { id: "email", label: "Email, the default" },
  { id: "unlinked", label: "Telegram, not linked" },
]

// Made up, in the shape generateOrderId() gives: store prefix + 8 chars.
const ORDER_ID = "DEM-k3p9x2qa"

// What happens last for each notification setting, from
// notification.service.ts and telegram.service.ts.
const OUTCOME: Record<Mode, { line: string; ok: boolean; empty?: string }> = {
  telegram: { line: "telegram.sendMessage → ok", ok: true },
  email: {
    line: "Email notification (not implemented yet)",
    ok: false,
    empty:
      "Nothing arrives. Email is the default setting, and sending email is still a TODO.",
  },
  unlinked: {
    line: "no telegramChatId, send skipped",
    ok: false,
    empty:
      "Nothing arrives. The store picked Telegram, but nobody linked a chat, so the send is skipped.",
  },
}

// phase: 0 idle, 1 placing, 2 saved, 3 notify fired, 4 customer answered,
// 5 notification done
const STEP_MS = [700, 1300, 1900, 2900]

export function OrderToTelegram() {
  const [mode, setMode] = useState<Mode>("telegram")
  const [phase, setPhase] = useState(0)
  const [shipped, setShipped] = useState(0) // 0 no, 1 toast, 2 confirmed
  const timers = useRef<number[]>([])
  const reduceMotion = useReducedMotion()

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
  }
  useEffect(() => clear, [])

  const run = () => {
    clear()
    setShipped(0)
    if (reduceMotion) {
      setPhase(5)
      return
    }
    setPhase(1)
    STEP_MS.forEach((ms, i) => {
      timers.current.push(window.setTimeout(() => setPhase(i + 2), ms))
    })
  }

  const ref = useInViewOnce<HTMLDivElement>(() => {
    if (phase === 0) run()
  })

  const pickMode = (next: Mode) => {
    if (next === mode) return
    track("demo-dukkani-notify-mode", { mode: next })
    clear()
    setMode(next)
    setPhase(0)
    setShipped(0)
  }

  const ship = () => {
    if (shipped) return
    track("demo-dukkani-ship")
    setShipped(1)
    timers.current.push(
      window.setTimeout(() => setShipped(2), reduceMotion ? 0 : 1100)
    )
  }

  const busy = phase > 0 && phase < 5
  const placed = phase >= 4
  const arrived = phase >= 5 && mode === "telegram"
  const fade = { duration: reduceMotion ? 0 : 0.3 }

  const log = [
    { at: 2, text: `order.create ${ORDER_ID}, PENDING, stock −1` },
    {
      at: 3,
      text: `notify(${mode === "email" ? "EMAIL" : "TELEGRAM"}), not awaited`,
    },
    { at: 4, text: "response → customer sees the order" },
    { at: 5, text: OUTCOME[mode].line, outcome: true },
  ]

  return (
    <Frame
      caption="Illustrative: demo store products and a made-up customer. The message, its two buttons and the 18.99 total are what telegram.service.ts sends."
      hint="Place the order"
    >
      <div ref={ref} className="p-3 sm:p-5">
        <div
          role="radiogroup"
          aria-label="How the store is notified"
          className="bg-foreground/[0.04] mb-4 grid grid-cols-3 gap-0.5 rounded-xl p-1 sm:inline-grid sm:rounded-full"
        >
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={mode === m.id}
              onClick={() => pickMode(m.id)}
              className={cn(
                "rounded-lg px-2 py-1.5 text-[0.6875rem] leading-tight transition-colors sm:rounded-full sm:px-3 sm:text-[0.75rem]",
                mode === m.id
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-[0.85fr_1.15fr]">
          <div className="border-glass-border flex h-[14rem] flex-col rounded-2xl border p-3.5 sm:h-[20rem]">
            <p className="eyebrow">Customer · checkout</p>
            <AnimatePresence mode="wait" initial={false}>
              {placed ? (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={fade}
                  className="flex flex-1 flex-col items-center justify-center text-center"
                >
                  <span className="bg-signal-soft text-signal grid size-10 place-items-center rounded-full">
                    <CheckIcon className="size-5" />
                  </span>
                  <p className="mt-3 text-[0.875rem] font-medium">
                    Order placed
                  </p>
                  <p className="text-muted-foreground mt-1 font-mono text-[0.6875rem]">
                    #{ORDER_ID}
                  </p>
                  <p className="text-faint-foreground mt-2 text-[0.6875rem]">
                    Cash on delivery
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="cart"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={fade}
                  className="flex flex-1 flex-col"
                >
                  <div className="mt-3 flex items-center gap-3">
                    <span
                      aria-hidden
                      className="bg-foreground/[0.06] size-11 shrink-0 rounded-lg"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[0.8125rem] font-medium">
                        Demo Plant Pot
                      </p>
                      <p className="text-muted-foreground text-[0.6875rem]">
                        × 1
                      </p>
                    </div>
                    <p className="font-mono text-[0.75rem]">18.990</p>
                  </div>
                  <dl className="border-glass-border mt-auto flex flex-col gap-1 border-t pt-3 text-[0.75rem]">
                    <div className="text-muted-foreground flex justify-between">
                      <dt>Shipping</dt>
                      <dd className="font-mono">12.000</dd>
                    </div>
                    <div className="flex justify-between font-medium">
                      <dt>Total</dt>
                      <dd className="font-mono">TND 30.990</dd>
                    </div>
                  </dl>
                  <button
                    type="button"
                    onClick={() => {
                      track("demo-dukkani-order", { mode })
                      run()
                    }}
                    disabled={busy}
                    className="bg-foreground text-background mt-3 flex h-10 items-center justify-center gap-2 rounded-xl text-[0.8125rem] font-medium transition-opacity disabled:opacity-70"
                  >
                    {busy ? (
                      <LoaderIcon className="size-4 animate-spin motion-reduce:animate-none" />
                    ) : (
                      <SendIcon className="size-3.5" />
                    )}
                    {busy ? "Placing…" : "Place order"}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="border-glass-border relative flex h-[20.5rem] flex-col overflow-hidden rounded-2xl border sm:h-[20rem]">
            <div className="border-glass-border flex items-center gap-2.5 border-b px-3.5 py-2.5">
              <span className="bg-signal text-background grid size-7 place-items-center rounded-full text-[0.6875rem] font-semibold">
                D
              </span>
              <div className="leading-tight">
                <p className="text-[0.8125rem] font-medium">Dukkani bot</p>
                <p className="text-faint-foreground text-[0.625rem]">
                  The merchant&apos;s Telegram
                </p>
              </div>
            </div>
            <div className="bg-foreground/[0.025] flex flex-1 flex-col justify-end gap-2 overflow-hidden p-3 [mask-image:linear-gradient(to_bottom,transparent,black_1.25rem)]">
              <AnimatePresence initial={false}>
                {arrived && (
                  <motion.div
                    key="order"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.4,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="max-w-[17rem]"
                  >
                    <div className="bg-background ring-glass-border rounded-2xl rounded-bl-md px-3 py-2.5 text-[0.71875rem] leading-snug ring-1">
                      <p>
                        <span className="mr-1">🛒</span>
                        <b>New Order #{ORDER_ID}</b>
                      </p>
                      <p className="mt-1.5">
                        <b>Store:</b> Demo Store
                        <br />
                        <b>Customer:</b> Amel
                        <br />
                        <b>Phone:</b> +21620000000
                      </p>
                      <p className="mt-1.5">
                        <b>Items:</b>
                        <br />• Demo Plant Pot (x1)
                      </p>
                      <p className="mt-1.5">
                        <b>Total:</b> 18.99
                      </p>
                      <p className="text-signal mt-1.5">View Order →</p>
                    </div>
                    <div className="mt-1 grid grid-cols-2 gap-1">
                      <button
                        type="button"
                        onClick={ship}
                        disabled={shipped > 0}
                        className={cn(
                          "rounded-lg px-2 py-1.5 text-[0.6875rem] transition-colors",
                          shipped
                            ? "bg-signal-soft text-signal-text"
                            : "bg-foreground/[0.07] hover:bg-foreground/[0.12]"
                        )}
                      >
                        <span className="mr-1">✅</span>Mark as Shipped
                      </button>
                      <span className="bg-foreground/[0.07] text-muted-foreground rounded-lg px-2 py-1.5 text-center text-[0.6875rem]">
                        <span className="mr-1">📞</span>Contact Customer
                      </span>
                    </div>
                  </motion.div>
                )}
                {arrived && shipped === 2 && (
                  <motion.p
                    key="shipped"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={fade}
                    className="bg-background ring-glass-border max-w-[17rem] rounded-2xl rounded-bl-md px-3 py-2 text-[0.71875rem] ring-1"
                  >
                    ✅ Order #{ORDER_ID} has been marked as shipped.
                  </motion.p>
                )}
              </AnimatePresence>
              {phase >= 5 && OUTCOME[mode].empty && (
                <p className="text-faint-foreground m-auto max-w-[15rem] text-center text-[0.75rem] leading-relaxed">
                  {OUTCOME[mode].empty}
                </p>
              )}
              {phase < 5 && (
                <p className="text-faint-foreground m-auto text-[0.75rem]">
                  {phase === 0 ? "No orders yet" : "…"}
                </p>
              )}
            </div>
            <AnimatePresence>
              {shipped === 1 && (
                <motion.p
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={fade}
                  role="status"
                  className="bg-foreground text-background absolute inset-x-3 top-14 rounded-xl px-3 py-2 text-center text-[0.71875rem]"
                >
                  ✅ Order #{ORDER_ID} marked as shipped!
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="mt-3 flex items-start justify-between gap-3">
          <ol
            aria-label="What the server does"
            className="flex min-h-[5rem] flex-1 flex-col gap-1 font-mono text-[0.6875rem]"
          >
            {log.map((line) => (
              <li
                key={line.at}
                aria-hidden={phase < line.at}
                className={cn(
                  "m-0 flex gap-2 leading-snug transition-opacity duration-300 motion-reduce:transition-none",
                  phase >= line.at ? "opacity-100" : "opacity-0"
                )}
              >
                <span className="text-faint-foreground">{line.at - 1}</span>
                <span
                  className={cn(
                    "break-words",
                    line.outcome
                      ? OUTCOME[mode].ok
                        ? "text-signal"
                        : "text-muted-foreground"
                      : "text-foreground/80"
                  )}
                >
                  {line.text}
                </span>
              </li>
            ))}
          </ol>
          <button
            type="button"
            onClick={() => {
              track("demo-dukkani-order", { mode, replay: true })
              run()
            }}
            disabled={busy}
            aria-label="Replay the order"
            className="border-glass-border text-muted-foreground hover:text-foreground hover:border-signal/40 grid size-8 shrink-0 place-items-center rounded-full border transition-colors disabled:opacity-40"
          >
            <RotateCcwIcon className="size-3.5" />
          </button>
        </div>
      </div>
    </Frame>
  )
}
