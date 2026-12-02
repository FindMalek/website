"use client"

import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

import { Frame } from "@/components/site/case-study/interactive/frame"

import { Segmented, StepControls, useStepper, useTrackOnce } from "./stepper"

type Scenario = "dry" | "submit" | "first" | "race"

interface Line {
  kind: "cmd" | "out" | "ok" | "bad"
  text: string
}

interface Stage {
  title: string
  lines: Line[]
}

const RUN = "<run>"
const NAME = `agent-issue-1-${RUN}`

const cmd = (text: string): Line => ({ kind: "cmd", text })
const out = (text: string): Line => ({ kind: "out", text })
const ok = (text: string): Line => ({ kind: "ok", text })
const bad = (text: string): Line => ({ kind: "bad", text })

const READ: Stage = {
  title: "Read",
  lines: [cmd("cafe issue view 1"), out("open, no other assignee")],
}

const CLAIM: Stage = {
  title: "Claim",
  lines: [
    cmd("cafe issue assign 1 <agent>"),
    cmd("cafe issue view 1"),
    out("assignees: <agent>"),
    ok("claimed #1"),
  ],
}

const WORKTREE: Stage = {
  title: "Worktree",
  lines: [
    cmd(
      `git worktree add -b agent/issue-1-<slug>-${RUN} ../<repo>-wt-issue-1-${RUN} main`
    ),
  ],
}

const AGENT: Stage = {
  title: "Agent",
  lines: [
    cmd("<agent command>   # gets ISSUE_NUMBER, ISSUE_TITLE, ISSUE_BODY"),
    out("1 commit on the branch"),
  ],
}

const DRY: Stage = {
  title: "Dry run",
  lines: [
    cmd(`cafe stack submit --name ${NAME} --base main --dry-run`),
    ok("dry run ok"),
  ],
}

const STAGES: Record<Scenario, Stage[]> = {
  dry: [
    READ,
    CLAIM,
    WORKTREE,
    AGENT,
    {
      ...DRY,
      lines: [
        ...DRY.lines,
        out("status: dry-run-ok. No --submit, so it stops here."),
      ],
    },
  ],
  submit: [
    READ,
    CLAIM,
    WORKTREE,
    AGENT,
    DRY,
    {
      title: "Submit",
      lines: [
        cmd(`cafe stack submit --name ${NAME} --base main`),
        cmd("cafe pr list"),
        out(`on cafe/${NAME}/*: #2`),
        cmd("cafe pr link 2 1 --type closes"),
        cmd("cafe issue comment 1 --body <provenance>"),
        ok("pull requests: #2"),
      ],
    },
  ],
  first: [
    READ,
    CLAIM,
    WORKTREE,
    AGENT,
    DRY,
    {
      title: "Submit",
      lines: [
        cmd(`cafe stack submit --name ${NAME} --base main`),
        out("PR numbers guessed from the submit JSON (shape undocumented)"),
        cmd("cafe issue comment 1 --body <provenance>"),
        bad("pull requests: #3, #2   # only #2 exists"),
      ],
    },
  ],
  race: [
    READ,
    {
      title: "Claim",
      lines: [
        cmd("cafe issue assign 1 <agent>"),
        cmd("cafe issue view 1"),
        out("assignees: <agent>, <other agent>"),
        bad("refused: lost the claim race to <other agent>"),
        out("No lease on GitCafe, so this read-back is best effort."),
      ],
    },
  ],
}

const ENDINGS: Record<Scenario, string> = {
  dry: "stops at the dry run",
  submit: "linked and commented",
  first: "the bug the fakes hid",
  race: "refused at step 2",
}

const TITLES = ["Read", "Claim", "Worktree", "Agent", "Dry run", "Submit"]

// The issue runner's six steps as a replay, with the ways a run ends.
export function IssueRunner() {
  const [scenario, setScenario] = useState<Scenario>("dry")
  const stages = STAGES[scenario]
  const root = useRef<HTMLDivElement>(null)
  const stepper = useStepper(root, stages.length, 1800)
  const trackOnce = useTrackOnce("demo-blog-issue-runner")
  const screen = useRef<HTMLDivElement>(null)
  const current = Math.min(stepper.step, stages.length - 1)

  useEffect(() => {
    const el = screen.current
    if (el) el.scrollTop = el.scrollHeight
  }, [current, scenario])

  const ended = current === stages.length - 1

  return (
    <Frame
      caption="Replay, simplified from runner.ts: every cafe call also passes --agent --json -R <repo>. Issue #1 and PR #2 are the sandbox run's numbers."
      hint="Pick an ending"
    >
      <div ref={root} className="flex flex-col gap-4 p-4 sm:p-5">
        <Segmented
          label="Run"
          value={scenario}
          onChange={(next) => {
            trackOnce("scenario")
            setScenario(next)
            stepper.reset()
          }}
          options={[
            { value: "dry", label: "Default" },
            { value: "submit", label: "--submit" },
            { value: "first", label: "First run" },
            { value: "race", label: "Claim race" },
          ]}
        />

        <ol className="grid grid-cols-6 gap-1">
          {TITLES.map((title, i) => {
            const reachable = i < stages.length
            const done = i < current
            const active = i === current
            return (
              <li key={title}>
                <button
                  type="button"
                  disabled={!reachable}
                  aria-current={active ? "step" : undefined}
                  aria-label={`Step ${i + 1}: ${title}${reachable ? "" : ", not reached"}`}
                  onClick={() => {
                    trackOnce("stage")
                    stepper.go(i)
                  }}
                  className={cn(
                    "flex w-full flex-col items-center gap-1 rounded-md py-1.5 transition-colors",
                    reachable ? "hover:bg-foreground/[0.05]" : "opacity-40"
                  )}
                >
                  <span
                    className={cn(
                      "grid size-6 place-items-center rounded-full border font-mono text-[0.625rem] transition-colors",
                      active
                        ? ended && stages[i].lines.some((l) => l.kind === "bad")
                          ? "border-destructive bg-destructive text-background"
                          : "border-signal bg-signal text-background"
                        : done
                          ? "border-signal/50 text-signal"
                          : "border-glass-border text-faint-foreground",
                      !reachable && "border-dashed"
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className="text-muted-foreground hidden text-[0.625rem] sm:block">
                    {title}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        <div
          ref={screen}
          className="bg-foreground/[0.035] border-glass-border h-[13.5rem] overflow-y-auto rounded-lg border p-3 font-mono text-[0.6875rem] leading-relaxed"
        >
          {stages.slice(0, current + 1).map((stage, i) => (
            <div
              key={`${scenario}-${i}`}
              className={cn("mb-2 last:mb-0", i < current && "opacity-55")}
            >
              <p className="text-faint-foreground">
                # {i + 1}. {stage.title.toLowerCase()}
              </p>
              {stage.lines.map((line, j) => (
                <p
                  key={j}
                  className={cn(
                    "whitespace-pre-wrap [overflow-wrap:anywhere]",
                    line.kind === "cmd" && "text-foreground",
                    line.kind === "out" && "text-muted-foreground",
                    line.kind === "ok" && "text-signal",
                    line.kind === "bad" && "text-destructive"
                  )}
                >
                  {line.kind === "cmd" ? "$ " : "  "}
                  {line.text}
                </p>
              ))}
            </div>
          ))}
        </div>

        <div className="border-glass-border -mx-4 -mb-4 flex items-center justify-between border-t px-3 py-2 sm:-mx-5 sm:-mb-5">
          <StepControls stepper={stepper} label="step" onAction={trackOnce} />
          <span className="text-faint-foreground text-[0.6875rem]">
            {ENDINGS[scenario]}
          </span>
        </div>
      </div>
    </Frame>
  )
}
