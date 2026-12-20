"use client"

import dynamic from "next/dynamic"

// Posts share one route, so static imports would ship every block to every post.
export const AllowlistRotation = dynamic(() =>
  import("./allowlist-rotation").then((m) => m.AllowlistRotation)
)
export const IssueRunner = dynamic(() =>
  import("./issue-runner").then((m) => m.IssueRunner)
)
export const LedgerOrder = dynamic(() =>
  import("./ledger-order").then((m) => m.LedgerOrder)
)
export const RateWindow = dynamic(() =>
  import("./rate-window").then((m) => m.RateWindow)
)
export const RefreshCapacity = dynamic(() =>
  import("./refresh-capacity").then((m) => m.RefreshCapacity)
)
export const SpecSlicer = dynamic(() =>
  import("./spec-slicer").then((m) => m.SpecSlicer)
)
