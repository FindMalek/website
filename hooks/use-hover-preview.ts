"use client"

import {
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

// A floating card beside a list that follows the mouse. It is placed before
// it renders, so it never paints at (0, 0) first: scrolling a row under a
// still cursor fires pointerenter without any pointermove. It renders into
// `container` (body): inside a Reveal that is still transforming in, `fixed`
// would be relative to the Reveal box instead of the viewport.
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
        if (event.pointerType === "mouse") show(value, event.clientY)
      },
      onFocus: (event: FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.matches(":focus-visible")) return
        const row = event.currentTarget.getBoundingClientRect()
        show(value, row.top + row.height / 2)
      },
      onBlur: () => setItem(null),
    }),
  }
}
