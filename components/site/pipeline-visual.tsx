// Jobflow has no public screens, so its card draws the shape of the work:
// a conversation goes in, a model extracts, an eval gate decides, a
// confirmed interview comes out.
const STEPS = [
  { label: "Recruiter call", sub: "transcript in" },
  { label: "Extract", sub: "LLM, typed output" },
  { label: "Eval gate", sub: "regressions blocked" },
  { label: "Interview", sub: "confirmed, task created" },
]

export function PipelineVisual() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-7 overflow-hidden px-6">
      <div
        aria-hidden
        className="absolute inset-0 opacity-50 [background-image:radial-gradient(var(--glass-border)_1px,transparent_1px)] [background-size:14px_14px]"
      />
      <ol className="relative flex w-full max-w-[460px] items-center justify-between">
        {STEPS.map((step, index) => (
          <li
            key={step.label}
            className="relative flex flex-1 flex-col items-center"
          >
            {index < STEPS.length - 1 && (
              <span
                aria-hidden
                className="absolute left-1/2 top-[13px] h-px w-full overflow-hidden bg-[color-mix(in_oklch,var(--signal)_35%,transparent)]"
              >
                <span
                  className="absolute inset-0 motion-safe:animate-[pipeline-flow_2.4s_linear_infinite]"
                  style={{ animationDelay: `${index * 0.6}s` }}
                >
                  <span className="bg-signal absolute inset-y-0 left-0 w-6 rounded-full blur-[1px]" />
                </span>
              </span>
            )}
            <span
              className={
                index === 2
                  ? "border-signal bg-background text-signal relative grid size-7 place-items-center rounded-full border font-mono text-[0.625rem]"
                  : "border-glass-border bg-background text-muted-foreground relative grid size-7 place-items-center rounded-full border font-mono text-[0.625rem]"
              }
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="mt-3 text-center text-[0.75rem] font-medium leading-tight">
              {step.label}
            </span>
            <span className="text-faint-foreground mt-0.5 text-center text-[0.625rem] leading-tight">
              {step.sub}
            </span>
          </li>
        ))}
      </ol>
      <div className="relative hidden w-full max-w-[460px] items-center gap-3 font-mono text-[0.6875rem] sm:flex">
        <span className="border-glass-border bg-background/80 text-muted-foreground flex-1 rounded-lg border px-3 py-2">
          &ldquo;Thursday at 10 works for me.&rdquo;
        </span>
        <span aria-hidden className="text-signal">
          →
        </span>
        <span className="border-signal/40 bg-background/80 flex-1 rounded-lg border px-3 py-2">
          <span className="text-faint-foreground">{"{ "}</span>
          slot: <span className="text-signal">&quot;Thu 10:00&quot;</span>,
          status: <span className="text-signal">&quot;confirmed&quot;</span>
          <span className="text-faint-foreground">{" }"}</span>
        </span>
      </div>
    </div>
  )
}
