"use client"

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

const GUTTER = 16
const NAV_CLEARANCE = 72

interface HoverNoteProps
  extends Omit<React.ComponentProps<"button">, "children"> {
  label: React.ReactNode
  children: React.ReactNode
  // Open under the trigger even when there's room above, so a note on a
  // subtitle doesn't cover the heading over it
  below?: boolean
}

// Spans only, so it can sit inside a paragraph. The card stays in DOM order
// right after its trigger, which keeps a link inside it next in the tab order.
export function HoverNote({
  label,
  children,
  below = false,
  className,
  onClick,
  ...props
}: HoverNoteProps) {
  const id = useId()
  const rootRef = useRef<HTMLSpanElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const cardRef = useRef<HTMLSpanElement>(null)
  const closeTimer = useRef(0)
  const pointerType = useRef("")
  const refocusing = useRef(false)
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState({ left: 0, above: true })

  const show = () => {
    window.clearTimeout(closeTimer.current)
    setOpen(true)
  }
  const hideSoon = () => {
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setOpen(false), 120)
  }

  useLayoutEffect(() => {
    const root = rootRef.current
    const card = cardRef.current
    if (!open || !root || !card) return
    const anchor = root.getBoundingClientRect()
    const width = card.offsetWidth
    const left = Math.min(
      Math.max(anchor.left + anchor.width / 2 - width / 2, GUTTER),
      window.innerWidth - GUTTER - width
    )
    setPosition({
      left: left - anchor.left,
      above: !below && anchor.top - card.offsetHeight - 8 > NAV_CLEARANCE,
    })
  }, [open, below])

  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    // Mobile browsers resize the height when the URL bar collapses on scroll
    const width = window.innerWidth
    const onResize = () => {
      if (window.innerWidth !== width) close()
    }
    const onPointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        rootRef.current?.contains(event.target)
      )
        return
      close()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      if (cardRef.current?.contains(document.activeElement)) {
        refocusing.current = true
        triggerRef.current?.focus()
        refocusing.current = false
      }
      close()
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    window.addEventListener("resize", onResize)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("resize", onResize)
    }
  }, [open])

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  return (
    <span
      ref={rootRef}
      className="relative"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") show()
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") hideSoon()
      }}
      onBlur={(event) => {
        if (
          event.relatedTarget instanceof Node &&
          rootRef.current?.contains(event.relatedTarget)
        )
          return
        setOpen(false)
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        data-cursor="More"
        className={cn(
          "hover:text-foreground decoration-current/40 cursor-default whitespace-nowrap underline decoration-dotted underline-offset-4 transition-colors",
          open && "text-foreground",
          className
        )}
        onPointerDown={(event) => {
          pointerType.current = event.pointerType
        }}
        onFocus={(event) => {
          if (
            !refocusing.current &&
            event.currentTarget.matches(":focus-visible")
          )
            show()
        }}
        onClick={(event) => {
          if (pointerType.current === "mouse") show()
          else setOpen((value) => !value)
          pointerType.current = ""
          onClick?.(event)
        }}
        {...props}
      >
        {label}
      </button>
      {open && (
        <span
          ref={cardRef}
          id={id}
          style={{ left: position.left }}
          className={cn(
            "bg-popover text-popover-foreground border-glass-border animate-in fade-in-0 absolute z-50 block w-max max-w-[min(18rem,calc(100vw-2rem))] rounded-xl border px-3 py-2.5 text-left text-[0.8125rem] leading-snug shadow-lg motion-reduce:animate-none",
            position.above
              ? "slide-in-from-bottom-1 bottom-full mb-2"
              : "slide-in-from-top-1 top-full mt-2"
          )}
        >
          {children}
        </span>
      )}
    </span>
  )
}
