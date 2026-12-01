import { AllowlistRotation } from "./allowlist-rotation"
import { IssueRunner } from "./issue-runner"
import { LedgerOrder } from "./ledger-order"
import { RateWindow } from "./rate-window"
import { RefreshCapacity } from "./refresh-capacity"
import { SpecSlicer } from "./spec-slicer"

// Interactive blocks for blog posts. Keep them in components/blog/interactive/
// and register them here; they render inside .blog-prose, so wrap them in
// not-prose.
export const BLOG_BLOCKS = {
  AllowlistRotation,
  IssueRunner,
  LedgerOrder,
  RateWindow,
  RefreshCapacity,
  SpecSlicer,
}
