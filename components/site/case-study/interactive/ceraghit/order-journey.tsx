"use client"

import { useEffect, useRef, useState } from "react"
import {
  BadgeCheckIcon,
  GlobeIcon,
  PackageIcon,
  ReceiptIcon,
  ShoppingBagIcon,
  SmartphoneIcon,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

import { Frame } from "../frame"

const STEPS = [
  {
    Icon: GlobeIcon,
    who: "Visitor",
    title: "Lands on the shop",
    body: "The language follows the device: French, English or Arabic, anything else gets French. The country picks dinars or euros.",
  },
  {
    Icon: ShoppingBagIcon,
    who: "Visitor",
    title: "Adds a piece to the cart",
    body: "Prices and payment status are never taken from the request. A forged price changes nothing.",
  },
  {
    Icon: ReceiptIcon,
    who: "Visitor",
    title: "Checks out",
    body: "Cash on delivery in Tunisia. Abroad, the bank account is on the order page and in the confirmation email.",
  },
  {
    Icon: SmartphoneIcon,
    who: "Owner",
    title: "Gets the order on his phone",
    body: "The dashboard is phone first, with a badge, and call and WhatsApp buttons on every order.",
  },
  {
    Icon: BadgeCheckIcon,
    who: "Owner",
    title: "Marks the transfer paid",
    body: "The one path to paid that isn't a gateway, and it's an audited action.",
  },
  {
    Icon: PackageIcon,
    who: "Owner",
    title: "Ships it",
    body: "Aramex labels are built against the sandbox until the studio signs the contract.",
  },
]

const STEP_MS = 3200

// Six steps from a visitor landing to a parcel leaving. It moves on by
// itself while it's on screen; tap a step to stop on it.
export function OrderJourney() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [visible, setVisible] = useState(false)
  const [held, setHeld] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      {
        threshold: 0.4,
      }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (paused || held || !visible || reduceMotion) return
    const timer = setTimeout(
      () => setActive((i) => (i + 1) % STEPS.length),
      STEP_MS
    )
    return () => clearTimeout(timer)
  }, [active, paused, held, visible, reduceMotion])

  const step = STEPS[active]

  return (
    <Frame
      caption="Tap a step to see it. It moves on by itself otherwise, and holds while you hover or focus it."
      hint="From visitor to parcel"
    >
      <div
        ref={ref}
        className="p-4 sm:p-6"
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        <ol className="relative grid grid-cols-6 gap-1">
          <span
            aria-hidden
            className="bg-glass-border absolute left-[8%] right-[8%] top-5 h-px"
          />
          <motion.span
            aria-hidden
            className="bg-signal absolute left-[8%] top-5 h-px w-[84%] origin-left"
            initial={false}
            animate={{ scaleX: active / (STEPS.length - 1) }}
            transition={{
              duration: reduceMotion ? 0 : 0.5,
              ease: [0.22, 1, 0.36, 1],
            }}
          />
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative flex flex-col items-center">
              <button
                type="button"
                aria-label={`${i + 1}. ${s.title}`}
                aria-current={i === active ? "step" : undefined}
                onClick={() => {
                  setActive(i)
                  setPaused(true)
                  track("demo-ceraghit-journey", { step: i + 1 })
                }}
                className={cn(
                  "bg-background relative grid size-10 place-items-center rounded-full border transition-all duration-300",
                  i === active
                    ? "border-signal text-signal scale-110 shadow-[0_0_0_4px_var(--signal-soft)]"
                    : i < active
                      ? "border-signal/50 text-signal/80"
                      : "border-glass-border text-faint-foreground hover:text-foreground"
                )}
              >
                <s.Icon className="size-4" />
              </button>
              <span
                className={cn(
                  "mt-2 hidden text-center text-[0.625rem] leading-tight sm:block",
                  i === active ? "text-foreground" : "text-faint-foreground"
                )}
              >
                {s.who}
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-6 min-h-[6.5rem]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: reduceMotion ? 0 : 0.25 }}
            >
              <p className="text-signal font-mono text-[0.6875rem]">
                {String(active + 1).padStart(2, "0")} · {step.who}
              </p>
              <p className="mt-1 font-medium">{step.title}</p>
              <p className="text-muted-foreground mt-1.5 text-[0.875rem] leading-relaxed">
                {step.body}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Frame>
  )
}
