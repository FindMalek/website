"use client"

import { useState } from "react"
import {
  BoxIcon,
  CheckIcon,
  GlobeIcon,
  LaptopIcon,
  LockIcon,
  RouterIcon,
  SignpostIcon,
  SplitIcon,
  XIcon,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

import { Frame } from "../frame"

type Origin = "internet" | "wifi" | "tailnet"

// Flip once public DNS for malekgarahellal.com points at the box.
const CUTOVER_DONE = false

interface Service {
  id: string
  name: string
  kind: string
  host?: string
  tailnetOnly: boolean
  what: string
  replaced?: string
  memory: string
}

const SERVICES: Service[] = [
  {
    id: "website",
    name: "This website",
    kind: "Next.js",
    host: "malekgarahellal.com",
    tailnetOnly: false,
    what: "A standalone Next.js image built from the repo Dockerfile. Dokploy rebuilds it on every push to main.",
    replaced: "Vercel",
    memory: "73 MB",
  },
  {
    id: "previews",
    name: "PR previews",
    kind: "One per PR",
    host: "pr-<N>-website.preview.findmalek.engineer",
    tailnetOnly: true,
    what: "One Dokploy app per pull request, built from the PR branch with noindex on, deleted when the PR closes.",
    replaced: "Vercel preview deployments",
    memory: "About 70 MB each",
  },
  {
    id: "lodesong",
    name: "lodesong",
    kind: "Music player",
    host: "player.findmalek.engineer",
    tailnetOnly: false,
    what: "My music player. A Bun server in front of Navidrome, so the browser never holds Navidrome credentials.",
    replaced: "Spotify",
    memory: "137 MB",
  },
  {
    id: "navidrome",
    name: "Navidrome",
    kind: "Music server",
    tailnetOnly: false,
    what: "My library, streamed over the Subsonic API to lodesong on the web and on my iPhone.",
    memory: "312 MB",
  },
  {
    id: "glitchtip",
    name: "GlitchTip",
    kind: "Errors",
    host: "errors.findmalek.engineer",
    tailnetOnly: false,
    what: "Error tracking. It speaks Sentry's protocol, so the site uses the Sentry SDK and only the DSN points home.",
    memory: "About 300 MB with its database",
  },
  {
    id: "umami",
    name: "Umami",
    kind: "Analytics",
    host: "analytics.findmalek.engineer",
    tailnetOnly: false,
    what: "Page views and the events these demos send. Previews report to a separate Umami site, so they never mix with production.",
    replaced: "Vercel Analytics",
    memory: "About 200 MB with its database",
  },
  {
    id: "openobserve",
    name: "OpenObserve",
    kind: "Traces",
    tailnetOnly: true,
    what: "OpenTelemetry traces from the server: every request, and every model call the chat makes. Prompts and outputs are not recorded.",
    memory: "371 MB",
  },
]

const ORIGINS: { id: Origin; label: string; short: string }[] = [
  { id: "internet", label: "From the internet", short: "Internet" },
  { id: "wifi", label: "From my wifi, Nov 18", short: "Wifi, Nov 18" },
  { id: "tailnet", label: "On my tailnet", short: "Tailnet" },
]

type StepState = "ok" | "fail" | "off"

interface Step {
  Icon: typeof BoxIcon
  label: string
  state: StepState
}

interface Route {
  steps: Step[]
  status: string
  ok: boolean
  note: string
}

function route(origin: Origin, service: Service): Route {
  const traefik = (state: StepState): Step => ({
    Icon: SplitIcon,
    label: "Traefik",
    state,
  })
  const target = (state: StepState): Step => ({
    Icon: BoxIcon,
    label: service.name,
    state,
  })

  if (service.id === "website" && !CUTOVER_DONE) {
    return {
      steps: [
        origin === "internet"
          ? { Icon: GlobeIcon, label: "Visitor", state: "ok" }
          : { Icon: LaptopIcon, label: "My laptop", state: "ok" },
        { Icon: SignpostIcon, label: "Public DNS", state: "fail" },
        { Icon: RouterIcon, label: "Router", state: "off" },
        traefik("off"),
        target("off"),
      ],
      status: "Cutover pending",
      ok: false,
      note: "Built and running on the box. Public DNS for malekgarahellal.com still points at Vercel, so the box doesn't serve it yet.",
    }
  }

  if (origin === "wifi" && service.id === "website") {
    return {
      steps: [
        { Icon: LaptopIcon, label: "My laptop", state: "ok" },
        { Icon: SignpostIcon, label: "Router DNS", state: "off" },
        { Icon: RouterIcon, label: "Router", state: "off" },
        traefik("off"),
        target("off"),
      ],
      status: "Not yet",
      ok: false,
      note: "On Nov 18 this site still ran on Vercel, so the outage didn't touch it.",
    }
  }

  if (origin === "tailnet" && service.id === "website") {
    const outside = route("internet", service)
    return {
      ...outside,
      steps: [
        { Icon: LaptopIcon, label: "My laptop", state: "ok" },
        ...outside.steps.slice(1),
      ],
      note: "AdGuard leaves malekgarahellal.com to public DNS, so my laptop takes the same path as any visitor.",
    }
  }

  if (origin === "tailnet") {
    return {
      steps: [
        { Icon: LaptopIcon, label: "My laptop", state: "ok" },
        { Icon: SignpostIcon, label: "AdGuard", state: "ok" },
        { Icon: LockIcon, label: "Tailscale", state: "ok" },
        traefik("ok"),
        target("ok"),
      ],
      status: "200",
      ok: true,
      note: "My findmalek.engineer names resolve to the box's Tailscale address, through AdGuard or, for previews, public DNS. The request goes through the tunnel and never touches the router.",
    }
  }

  if (origin === "wifi" && service.id === "previews") {
    return {
      steps: [
        { Icon: LaptopIcon, label: "My laptop", state: "ok" },
        { Icon: SignpostIcon, label: "Router DNS", state: "off" },
        { Icon: RouterIcon, label: "Router", state: "off" },
        traefik("off"),
        target("off"),
      ],
      status: "Not yet",
      ok: false,
      note: "Previews of this site started on Dec 1, after this outage. Their names resolve to a Tailscale address, so they never depend on the router turning traffic back inside.",
    }
  }

  if (origin === "wifi") {
    return {
      steps: [
        { Icon: LaptopIcon, label: "My laptop", state: "ok" },
        { Icon: SignpostIcon, label: "Router DNS", state: "ok" },
        { Icon: RouterIcon, label: "Router", state: "fail" },
        traefik("off"),
        target("off"),
      ],
      status: "Timed out",
      ok: false,
      note: "DNS gave my public IP. The router would have to turn the packet back inside to the box, and it doesn't do hairpin NAT. Every site timed out at home and loaded fine on cellular.",
    }
  }

  if (service.id === "previews") {
    return {
      steps: [
        { Icon: GlobeIcon, label: "Visitor", state: "ok" },
        { Icon: SignpostIcon, label: "Public DNS", state: "fail" },
        { Icon: RouterIcon, label: "Router", state: "off" },
        traefik("off"),
        target("off"),
      ],
      status: "No route",
      ok: false,
      note: "Preview names resolve to a Tailscale address. From outside my tailnet there is nothing to connect to.",
    }
  }

  if (service.tailnetOnly) {
    return {
      steps: [
        { Icon: GlobeIcon, label: "Visitor", state: "ok" },
        { Icon: SignpostIcon, label: "Public DNS", state: "ok" },
        { Icon: RouterIcon, label: "Router", state: "ok" },
        traefik("fail"),
        target("off"),
      ],
      status: "403",
      ok: false,
      note: "Traefik only lets tailnet addresses through to private tools, even when someone sends the right Host header to my public IP.",
    }
  }

  return {
    steps: [
      { Icon: GlobeIcon, label: "Visitor", state: "ok" },
      { Icon: SignpostIcon, label: "Public DNS", state: "ok" },
      { Icon: RouterIcon, label: "Router", state: "ok" },
      traefik("ok"),
      target("ok"),
    ],
    status: "200",
    ok: true,
    note: "Public DNS points at home.findmalek.engineer, which a timer keeps on my current home IP. The router forwards the request to the box, and Traefik matches the host and answers with a wildcard certificate.",
  }
}

// Pick where a request comes from and a service, and watch how it gets
// there or where it stops.
export function ServiceMap() {
  const [origin, setOrigin] = useState<Origin>("internet")
  const [serviceId, setServiceId] = useState("website")
  const reduceMotion = useReducedMotion()

  const service = SERVICES.find((s) => s.id === serviceId) ?? SERVICES[0]
  const path = route(origin, service)
  const key = `${origin}-${service.id}`

  const pick = (nextOrigin: Origin, nextService: string) => {
    setOrigin(nextOrigin)
    setServiceId(nextService)
    track("demo-homelab-map", { from: nextOrigin, service: nextService })
  }

  return (
    <Frame
      caption="Pick where you are, then a service. Memory is one reading from Dec 2."
      hint="One box, seven services"
    >
      <div className="p-4 sm:p-6">
        <div
          role="group"
          aria-label="Where the request comes from"
          className="bg-foreground/[0.04] grid grid-cols-3 gap-1 rounded-full p-1"
        >
          {ORIGINS.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={origin === o.id}
              onClick={() => pick(o.id, serviceId)}
              className={cn(
                "rounded-full px-2 py-1.5 text-[0.75rem] transition-colors sm:text-[0.8125rem]",
                origin === o.id
                  ? "bg-background text-foreground ring-glass-border shadow-sm ring-1"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span className="sm:hidden">{o.short}</span>
              <span className="hidden sm:inline">{o.label}</span>
            </button>
          ))}
        </div>

        <ol
          aria-label="The path of the request"
          className="relative mt-6 grid grid-cols-5"
        >
          {path.steps.map((step, i) => {
            const lit = step.state !== "off"
            return (
              <li
                key={i}
                className="relative flex flex-col items-center text-center"
              >
                {i > 0 && (
                  <span
                    aria-hidden
                    className="absolute right-1/2 top-5 h-px w-full overflow-hidden"
                  >
                    <span className="bg-glass-border absolute inset-0" />
                    <motion.span
                      key={`${key}-${i}`}
                      className="bg-signal absolute inset-y-0 left-0"
                      initial={{ width: reduceMotion ? "100%" : "0%" }}
                      animate={{ width: lit ? "100%" : "0%" }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.25,
                        delay: reduceMotion ? 0 : i * 0.18,
                      }}
                    />
                  </span>
                )}
                <motion.span
                  key={`${key}-node-${i}`}
                  initial={reduceMotion ? false : { scale: 0.85, opacity: 0.4 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.2,
                    delay: reduceMotion ? 0 : i * 0.18,
                  }}
                  className={cn(
                    "bg-background relative grid size-10 place-items-center rounded-full border",
                    step.state === "ok" &&
                      "border-signal text-signal shadow-[0_0_0_4px_var(--signal-soft)]",
                    step.state === "fail" &&
                      "border-foreground text-foreground border-dashed",
                    step.state === "off" &&
                      "border-glass-border text-faint-foreground"
                  )}
                >
                  <step.Icon className="size-4" />
                  {step.state === "fail" && (
                    <span className="bg-foreground text-background absolute -right-1 -top-1 grid size-4 place-items-center rounded-full">
                      <XIcon className="size-2.5" strokeWidth={3} />
                    </span>
                  )}
                </motion.span>
                <span
                  className={cn(
                    "mt-2 line-clamp-2 px-0.5 text-[0.625rem] leading-tight sm:text-[0.6875rem]",
                    step.state === "off"
                      ? "text-faint-foreground"
                      : "text-foreground"
                  )}
                >
                  {step.label}
                </span>
              </li>
            )
          })}
        </ol>

        <div
          aria-live="polite"
          className="mt-5 min-h-[9.5rem] sm:min-h-[4.5rem]"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
              className="flex gap-3"
            >
              <span
                className={cn(
                  "h-fit shrink-0 rounded-full border px-2 py-0.5 font-mono text-[0.6875rem]",
                  path.ok
                    ? "border-signal/40 bg-signal-soft text-signal"
                    : "border-foreground/30 text-foreground"
                )}
              >
                {path.status}
              </span>
              <p className="text-muted-foreground text-[0.875rem] leading-relaxed">
                {path.note}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div
          role="group"
          aria-label="Services on the box"
          className="mt-5 grid grid-cols-2 gap-1.5 sm:grid-cols-4"
        >
          {SERVICES.map((s) => {
            const reachable = route(origin, s).ok
            const active = s.id === service.id
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={active}
                onClick={() => pick(origin, s.id)}
                className={cn(
                  "flex min-w-0 flex-col items-start rounded-xl border px-3 py-2.5 text-left transition-colors",
                  active
                    ? "border-signal bg-signal-soft"
                    : "border-glass-border hover:border-signal/40"
                )}
              >
                <span className="flex w-full items-center justify-between gap-2">
                  <span className="truncate text-[0.8125rem] font-medium">
                    {s.name}
                  </span>
                  {reachable ? (
                    <CheckIcon
                      aria-label="reachable from here"
                      className="text-signal size-3.5 shrink-0"
                    />
                  ) : (
                    <XIcon
                      aria-label="not reachable from here"
                      className="text-faint-foreground size-3.5 shrink-0"
                    />
                  )}
                </span>
                <span className="text-muted-foreground mt-0.5 text-[0.6875rem]">
                  {s.kind}
                </span>
              </button>
            )
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.dl
            key={service.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
            className="border-glass-border mt-5 grid min-h-[14rem] grid-cols-2 content-start gap-x-6 gap-y-3 border-t pt-4 sm:min-h-[9.5rem] sm:grid-cols-[1.7fr_1fr_1fr]"
          >
            <div className="col-span-2 sm:col-span-3">
              <dt className="text-faint-foreground text-[0.75rem]">
                What it is
              </dt>
              <dd className="text-foreground/90 mt-0.5 text-[0.875rem] leading-relaxed">
                {service.what}
              </dd>
            </div>
            <div className="col-span-2 min-w-0 sm:col-span-1">
              <dt className="text-faint-foreground text-[0.75rem]">
                Who can open it
              </dt>
              <dd className="text-foreground/90 mt-0.5 text-[0.875rem]">
                {service.id === "website" && !CUTOVER_DONE
                  ? "Cutover pending"
                  : service.tailnetOnly
                    ? "Only my tailnet"
                    : "Anyone"}
                {service.host && (
                  <span className="text-muted-foreground block break-all font-mono text-[0.6875rem]">
                    {service.host}
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-faint-foreground text-[0.75rem]">
                Memory, Dec 2
              </dt>
              <dd className="text-foreground/90 mt-0.5 text-[0.875rem]">
                {service.memory}
              </dd>
            </div>
            {service.replaced && (service.id !== "website" || CUTOVER_DONE) && (
              <div>
                <dt className="text-faint-foreground text-[0.75rem]">
                  Replaced
                </dt>
                <dd className="text-foreground/90 mt-0.5 text-[0.875rem]">
                  {service.replaced}
                </dd>
              </div>
            )}
          </motion.dl>
        </AnimatePresence>
      </div>
    </Frame>
  )
}
