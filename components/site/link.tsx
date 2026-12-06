"use client"

import { useSyncExternalStore } from "react"
import NextLink from "next/link"

import { isConstrainedNetwork } from "@/lib/network"

const subscribe = () => () => {}

// next/link that stops prefetching every link in view when the visitor is on
// Save-Data or a 3g-or-worse link; the page then loads when it's clicked.
// The App Router doesn't check either on its own.
export function Link(props: React.ComponentProps<typeof NextLink>) {
  const constrained = useSyncExternalStore(
    subscribe,
    isConstrainedNetwork,
    () => false
  )
  return <NextLink {...props} prefetch={constrained ? false : props.prefetch} />
}
