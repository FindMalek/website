"use client"

import NextLink from "next/link"

import { isConstrainedNetwork } from "@/lib/network"

// next/link that stops prefetching every link in view when the visitor is on
// Save-Data or a 3g-or-worse link; the page then loads when it's clicked.
// The App Router doesn't check either on its own. `prefetch` never reaches
// the DOM, so reading the connection during render can't cause a mismatch.
export function Link(props: React.ComponentProps<typeof NextLink>) {
  return (
    <NextLink
      {...props}
      prefetch={isConstrainedNetwork() ? false : props.prefetch}
    />
  )
}
