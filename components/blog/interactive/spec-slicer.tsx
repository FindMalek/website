"use client"

import { useRef, useState } from "react"

import { cn } from "@/lib/utils"

import { Frame } from "@/components/site/case-study/interactive/frame"

import {
  Segmented,
  StableText,
  StepControls,
  useStepper,
  useTrackOnce,
} from "./stepper"

interface Operation {
  after: string
  before: string
  method: string
  path: string
  rule: string
}

// Rows from BEFORE_AFTER.md in gitcafe-agent-kit; the rule is the branch of
// nameParts() in openapi-slicer/src/naming.ts that produced each name.
const OPERATIONS: Operation[] = [
  {
    after: "listWebhookDeliveryAttempts",
    before:
      "getApiReposByOwnerByRepoWebhooksByWebhookIdDeliveriesByDeliveryIdAttempts",
    method: "GET",
    path: "/api/repos/{owner}/{repo}/webhooks/{webhookId}/deliveries/{deliveryId}/attempts",
    rule: "GET on a collection is list. Parent nouns go singular, the last one stays plural.",
  },
  {
    after: "listPullRequests",
    before: "getApiReposByOwnerByRepoPulls",
    method: "GET",
    path: "/api/repos/{owner}/{repo}/pulls/",
    rule: "GET on a collection is list, and pulls is aliased to PullRequests.",
  },
  {
    after: "getPullRequest",
    before: "getApiReposByOwnerByRepoPullsByPr",
    method: "GET",
    path: "/api/repos/{owner}/{repo}/pulls/{pr}",
    rule: "Ends on a path parameter, so it's one item: get, singular.",
  },
  {
    after: "mergePullRequest",
    before: "postApiReposByOwnerByRepoPullsByPrMerge",
    method: "POST",
    path: "/api/repos/{owner}/{repo}/pulls/{pr}/merge",
    rule: "POST to a known action segment: the action becomes the verb.",
  },
  {
    after: "unlockIssue",
    before: "deleteApiReposByOwnerByRepoIssuesByIssueLock",
    method: "DELETE",
    path: "/api/repos/{owner}/{repo}/issues/{issue}/lock",
    rule: "DELETE on an action uses its inverse: lock becomes unlock.",
  },
  {
    after: "listRepoActionRuns",
    before: "getApiReposByOwnerByRepoActionsRuns",
    method: "GET",
    path: "/api/repos/{owner}/{repo}/actions/runs",
    rule: "listActionRuns collided with another operation, so the repo-scoped one gets a Repo infix.",
  },
]

const PATH_CLASS =
  "text-muted-foreground break-all font-mono text-[0.6875rem] leading-relaxed"
const BEFORE_CLASS =
  "text-muted-foreground break-all font-mono text-[0.75rem] leading-snug line-through decoration-[color-mix(in_oklch,var(--foreground)_30%,transparent)]"
const RULE_CLASS = "text-foreground/80 text-[0.8125rem] leading-snug"

const TOKENS = {
  full: 523_188,
  index: 14_729,
  medianOp: 5_979,
  listPullRequests: 11_169,
}

type Load = "full" | "sliced"

const k = (n: number) => `${Math.round(n / 1000)}K`

function Bar({
  label,
  tokens,
  tone,
  note,
}: {
  label: string
  tokens: number
  tone: "full" | "slice"
  note?: string
}) {
  return (
    <li>
      <div className="mb-1 flex justify-between gap-3 text-[0.75rem]">
        <span className="text-muted-foreground truncate">{label}</span>
        <span className="shrink-0 font-mono tabular-nums">
          ~{k(tokens)}
          {note && <span className="text-faint-foreground"> {note}</span>}
        </span>
      </div>
      <div className="bg-foreground/[0.06] h-2 overflow-hidden rounded-full">
        <div
          className={cn(
            "h-full rounded-full motion-safe:transition-[width] motion-safe:duration-500",
            tone === "full" ? "bg-foreground/60" : "bg-signal"
          )}
          style={{
            width: `max(4px, ${(tokens / TOKENS.full) * 100}%)`,
          }}
        />
      </div>
    </li>
  )
}

// Pick an operation: its path-derived id, the verb name the slicer gives it,
// and what an agent has to load to call it.
export function SpecSlicer() {
  const root = useRef<HTMLDivElement>(null)
  const stepper = useStepper(root, OPERATIONS.length, 3200)
  const [load, setLoad] = useState<Load>("sliced")
  const trackOnce = useTrackOnce("demo-blog-slicer")
  const op = OPERATIONS[stepper.step]
  const opTokens =
    op.after === "listPullRequests" ? TOKENS.listPullRequests : TOKENS.medianOp

  return (
    <Frame
      caption="Real ids and counts from the repo's BEFORE_AFTER.md. Tokens are characters divided by four."
      hint="Pick an operation"
    >
      <div ref={root} className="flex flex-col gap-5 p-4 sm:p-5">
        <div
          role="group"
          aria-label="Operation"
          className="flex flex-wrap gap-1.5"
        >
          {OPERATIONS.map((o, i) => (
            <button
              key={o.after}
              type="button"
              aria-pressed={i === stepper.step}
              onClick={() => {
                trackOnce("pick")
                stepper.go(i)
              }}
              className={cn(
                "rounded-full border px-2.5 py-1 font-mono text-[0.6875rem] transition-colors",
                i === stepper.step
                  ? "border-signal bg-signal-soft text-foreground"
                  : "border-glass-border text-muted-foreground hover:text-foreground"
              )}
            >
              {o.after}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="flex items-start gap-2">
            <span className="bg-foreground text-background shrink-0 rounded px-1.5 py-0.5 font-mono text-[0.625rem] font-semibold">
              {op.method}
            </span>
            <div className="min-w-0 flex-1">
              <StableText
                texts={OPERATIONS.map((o) => o.path)}
                className={PATH_CLASS}
              >
                <p className={PATH_CLASS}>{op.path}</p>
              </StableText>
            </div>
          </div>
          <div className="border-glass-border grid gap-2 rounded-lg border p-3">
            <div>
              <p className="eyebrow mb-1">
                Generated id · {op.before.length} chars
              </p>
              <StableText
                texts={OPERATIONS.map((o) => o.before)}
                className={BEFORE_CLASS}
              >
                <p className={BEFORE_CLASS}>{op.before}</p>
              </StableText>
            </div>
            <div>
              <p className="eyebrow mb-1">
                Slicer name · {op.after.length} chars
              </p>
              <p className="text-signal font-mono text-[0.9375rem] font-medium">
                {op.after}
              </p>
            </div>
          </div>
          <StableText
            texts={OPERATIONS.map((o) => o.rule)}
            className={RULE_CLASS}
          >
            <p className={RULE_CLASS}>{op.rule}</p>
          </StableText>
        </div>

        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="eyebrow">Tokens to call it</p>
            <Segmented
              label="How the agent loads the spec"
              value={load}
              onChange={(next) => {
                trackOnce("load")
                setLoad(next)
              }}
              options={[
                { value: "full", label: "Whole spec" },
                { value: "sliced", label: "Index + one op" },
              ]}
            />
          </div>
          <ul className="flex min-h-[6.5rem] flex-col gap-3">
            {load === "full" ? (
              <Bar
                label="openapi.json, 547 operations"
                tokens={TOKENS.full}
                tone="full"
              />
            ) : (
              <>
                <Bar
                  label="INDEX.md, one line per operation"
                  tokens={TOKENS.index}
                  tone="slice"
                />
                <Bar
                  label={`ops/${op.after}.json`}
                  tokens={opTokens}
                  tone="slice"
                  note={op.after === "listPullRequests" ? "measured" : "median"}
                />
              </>
            )}
          </ul>
        </div>

        <div className="border-glass-border -mx-4 -mb-4 flex items-center justify-between border-t px-3 py-2 sm:-mx-5 sm:-mb-5">
          <StepControls
            stepper={stepper}
            label="operation"
            onAction={trackOnce}
          />
          <span className="text-faint-foreground text-[0.6875rem]">
            547 of 547 renamed
          </span>
        </div>
      </div>
    </Frame>
  )
}
