"use client"

import { useState } from "react"
import Image from "next/image"
import { AnimatePresence, motion } from "motion/react"

import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

import { Frame } from "./frame"

interface Option {
  label: string
  src: string
  alt: string
  note?: string
}

// A segmented control that swaps between screenshots of the same screen.
export function ShotSwitch({
  options,
  caption,
  aspect = "16/10",
}: {
  options: Option[]
  caption?: string
  aspect?: string
}) {
  const [index, setIndex] = useState(0)
  const current = options[index]

  return (
    <Frame caption={current.note ?? caption} hint="Switch views">
      <div className="relative">
        <div className="relative w-full" style={{ aspectRatio: aspect }}>
          <AnimatePresence initial={false}>
            <motion.div
              key={current.src}
              initial={{ opacity: 0, scale: 1.01 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="absolute inset-0"
            >
              <Image
                src={current.src}
                alt={current.alt}
                fill
                sizes="(min-width: 680px) 640px, 100vw"
                className="object-cover object-top"
              />
            </motion.div>
          </AnimatePresence>
        </div>
        {/* Below the image on phones, where the labels would cover it. */}
        <div
          role="group"
          aria-label="Screenshot"
          className="border-glass-border sm:glass flex flex-wrap justify-center gap-0.5 border-t p-1.5 sm:absolute sm:bottom-3 sm:left-1/2 sm:max-w-[calc(100%-1.5rem)] sm:-translate-x-1/2 sm:flex-nowrap sm:overflow-x-auto sm:rounded-full sm:p-1"
        >
          {options.map((option, i) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={i === index}
              onClick={() => {
                track("demo-shot-switch", { view: option.label })
                setIndex(i)
              }}
              className={cn(
                "relative shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-[0.75rem] transition-colors",
                i === index
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {i === index && (
                <motion.span
                  layoutId={`shot-switch-${options[0].src}`}
                  className="bg-foreground/10 absolute inset-0 rounded-full"
                />
              )}
              <span className="relative">{option.label}</span>
            </button>
          ))}
        </div>
      </div>
    </Frame>
  )
}
