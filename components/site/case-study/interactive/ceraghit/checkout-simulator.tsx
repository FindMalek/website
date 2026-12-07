"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"

import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

import { Frame } from "../frame"

const COUNTRIES = [
  { id: "tn", label: "Tunisia", domestic: true },
  { id: "fr", label: "France", domestic: false },
  { id: "de", label: "Germany", domestic: false },
  { id: "us", label: "United States", domestic: false },
] as const

type Method = "cod" | "transfer"

const METHODS: Record<Method, { label: string; region: "Tunisia" | "abroad" }> =
  {
    cod: { label: "Cash on delivery", region: "Tunisia" },
    transfer: { label: "Bank transfer", region: "abroad" },
  }

// Pick where the visitor is and what the owner has switched on, and see
// what the shop shows. The rules are the real ones from the case study;
// the screen is a sketch of them.
export function CheckoutSimulator() {
  const [country, setCountry] = useState<(typeof COUNTRIES)[number]["id"]>("tn")
  const [enabled, setEnabled] = useState<Record<Method, boolean>>({
    cod: true,
    transfer: true,
  })
  const [refused, setRefused] = useState<string | null>(null)

  const domestic = COUNTRIES.find((c) => c.id === country)!.domestic
  const method: Method = domestic ? "cod" : "transfer"

  const toggle = (key: Method) => {
    const next = { ...enabled, [key]: !enabled[key] }
    if (!next[key]) {
      setRefused(
        `Not saved: ${METHODS[key].region === "Tunisia" ? "Tunisia" : "every country abroad"} would be left with no way to pay.`
      )
      track("demo-ceraghit-toggle", { method: key, refused: true })
      return
    }
    setRefused(null)
    setEnabled(next)
  }

  return (
    <Frame
      caption="A sketch of the real rules: the country picks the currency and the way to pay, and the dashboard won't save a setup that leaves a market with no way to pay."
      hint="Change the country"
    >
      <div className="grid gap-0 sm:grid-cols-[1.15fr_1fr]">
        <div className="p-4 sm:p-5">
          <p className="eyebrow">Visitor from</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {COUNTRIES.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={country === c.id}
                onClick={() => {
                  setCountry(c.id)
                  track("demo-ceraghit-country", { country: c.id })
                }}
                className={cn(
                  "rounded-full border px-3 py-1 text-[0.75rem] transition-colors",
                  country === c.id
                    ? "border-signal/60 bg-signal-soft text-foreground"
                    : "border-glass-border text-muted-foreground hover:text-foreground"
                )}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="border-glass-border mt-5 rounded-xl border p-4">
            <p className="text-faint-foreground text-[0.6875rem] uppercase tracking-wider">
              Bas-relief
            </p>
            <p className="font-display mt-1 text-[1.5rem] leading-none">
              Medusa
            </p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={domestic ? "dt" : "eur"}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="mt-3 font-mono text-[1.25rem]"
              >
                {domestic ? "410 DT" : "120 €"}
              </motion.p>
            </AnimatePresence>
            <p className="text-faint-foreground mt-1 text-[0.6875rem]">
              {domestic
                ? "The dinar price."
                : "The euro price the owner typed. Not a conversion."}
            </p>
            <div className="mt-4 flex flex-col gap-1.5">
              <p className="text-muted-foreground text-[0.75rem]">Pay with</p>
              {(Object.keys(METHODS) as Method[]).map((key) => {
                const available = key === method && enabled[key]
                return (
                  <div
                    key={key}
                    className={cn(
                      "flex items-center justify-between rounded-lg border px-3 py-2 text-[0.8125rem] transition-all",
                      available
                        ? "border-signal/50 text-foreground"
                        : "border-glass-border text-faint-foreground opacity-50"
                    )}
                  >
                    {METHODS[key].label}
                    <span className="font-mono text-[0.625rem]">
                      {available ? "available" : `${METHODS[key].region} only`}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="border-glass-border bg-foreground/[0.02] border-t p-4 sm:border-l sm:border-t-0 sm:p-5">
          <p className="eyebrow">Owner&apos;s dashboard</p>
          <p className="text-muted-foreground mt-2 text-[0.75rem] leading-relaxed">
            Payment methods. Try switching one off.
          </p>
          <div className="mt-4 flex flex-col gap-2">
            {(Object.keys(METHODS) as Method[]).map((key) => (
              <label
                key={key}
                className="border-glass-border flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-3 py-2.5"
              >
                <span className="text-[0.8125rem]">
                  {METHODS[key].label}
                  <span className="text-faint-foreground block text-[0.6875rem]">
                    {METHODS[key].region === "Tunisia"
                      ? "Tunisia, dinars only"
                      : "Every other country"}
                  </span>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled[key]}
                  onClick={() => toggle(key)}
                  className={cn(
                    "relative h-5 w-9 shrink-0 rounded-full transition-colors",
                    enabled[key] ? "bg-signal" : "bg-foreground/20"
                  )}
                >
                  <motion.span
                    layout
                    className="bg-background absolute top-0.5 size-4 rounded-full shadow"
                    style={{ left: enabled[key] ? 18 : 2 }}
                  />
                </button>
              </label>
            ))}
          </div>
          <AnimatePresence>
            {refused && (
              <motion.p
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: [0, -4, 4, -2, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                role="alert"
                className="bg-destructive/10 text-destructive-text mt-3 rounded-lg px-3 py-2 text-[0.75rem] leading-snug"
              >
                {refused}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Frame>
  )
}
