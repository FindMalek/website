"use client"

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type PointerEvent,
} from "react"
import { useMotionValue } from "motion/react"

const GAP = 32
const EDGE = 8

const subscribe = () => () => {}

// Placed before it shows: a row scrolled under a still cursor gets pointerenter but no pointermove.
export function useHoverPreview<T>({
  height,
  offset,
}: {
  height: number
  offset: number
}) {
  const [item, setItem] = useState<T | null>(null)
  const top = useMotionValue(0)
  const left = useMotionValue(0)
  const listRef = useRef<HTMLUListElement>(null)
  // Not inside the list: a Reveal still transforming in would anchor `fixed` to itself.
  const container = useSyncExternalStore(
    subscribe,
    () => document.body,
    () => null
  )

  const place = (y: number) => {
    const max = window.innerHeight - height - EDGE
    top.set(Math.max(EDGE, Math.min(y - offset, max)))
    left.set((listRef.current?.getBoundingClientRect().right ?? 0) + GAP)
  }

  const show = (value: T, y: number) => {
    place(y)
    setItem(value)
  }

  // Focus fires before the browser scrolls the row into view.
  const focused = useRef<HTMLElement | null>(null)
  useEffect(() => {
    const row = focused.current
    if (!item || !row) return
    const follow = () => {
      const box = row.getBoundingClientRect()
      place(box.top + box.height / 2)
    }
    const frame = requestAnimationFrame(follow)
    window.addEventListener("scroll", follow, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", follow)
    }
  })

  return {
    item,
    top,
    left,
    listRef,
    container,
    listProps: {
      onPointerMove: (event: PointerEvent) => {
        if (event.pointerType === "mouse") place(event.clientY)
      },
      onPointerLeave: () => setItem(null),
    },
    rowProps: (value: T) => ({
      onPointerEnter: (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return
        focused.current = null
        show(value, event.clientY)
      },
    }),
    focusProps: (value: T) => ({
      onFocus: (event: FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.matches(":focus-visible")) return
        focused.current = event.currentTarget
        const row = event.currentTarget.getBoundingClientRect()
        show(value, row.top + row.height / 2)
      },
      onBlur: (event: FocusEvent<HTMLElement>) => {
        if (focused.current !== event.currentTarget) return
        focused.current = null
        setItem(null)
      },
    }),
  }
}
