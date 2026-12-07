"use client"

import { useEffect, useState } from "react"
import { ClockIcon } from "lucide-react"

const ROOT_ID = "local-time"
const TEXT_ID = "local-time-text"

// Globals and arguments only: it is also serialized into the inline script
// that paints the clock before hydration.
function formatClock(timeZone: string) {
  const now = new Date()
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now)
  // "GMT+01:00", or "GMT" at UTC
  const offset = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName: "longOffset",
  })
    .formatToParts(now)
    .find((part) => part.type === "timeZoneName")
    ?.value.match(/([+-])(\d{2}):(\d{2})/)
  const zoneMinutes = offset
    ? (offset[1] === "-" ? -1 : 1) *
      (Number(offset[2]) * 60 + Number(offset[3]))
    : 0
  const diff = Math.round(zoneMinutes + now.getTimezoneOffset())
  if (diff === 0) return time + " here, same time as you"
  const hours = Math.floor(Math.abs(diff) / 60)
  const minutes = Math.abs(diff) % 60
  const amount = [hours && hours + "h", minutes && minutes + "m"]
    .filter(Boolean)
    .join(" ")
  return (
    time + " here, " + amount + (diff > 0 ? " ahead of you" : " behind you")
  )
}

function paintClock(
  timeZone: string,
  ids: { root: string; text: string },
  format: typeof formatClock
) {
  try {
    const text = document.getElementById(ids.text)
    if (text) text.textContent = format(timeZone)
    document.getElementById(ids.root)?.removeAttribute("hidden")
  } catch {}
}

export function LocalTime({ timeZone }: { timeZone: string }) {
  const [text, setText] = useState("")

  useEffect(() => {
    let timer = 0
    const tick = () => {
      try {
        setText(formatClock(timeZone))
      } catch {
        // Browsers without `longOffset` throw a RangeError; hide the clock.
        setText("")
      }
      const now = new Date()
      timer = window.setTimeout(
        tick,
        60000 - now.getSeconds() * 1000 - now.getMilliseconds()
      )
    }
    tick()
    return () => window.clearTimeout(timer)
  }, [timeZone])

  return (
    <span
      id={ROOT_ID}
      hidden={!text}
      suppressHydrationWarning
      className="inline-flex items-center gap-1.5"
    >
      <ClockIcon aria-hidden className="size-3.5" />
      <span id={TEXT_ID} suppressHydrationWarning>
        {text}
      </span>
      <script
        // Fixed, developer-authored source; only the time zone is interpolated, as JSON.
        dangerouslySetInnerHTML={{
          __html: `(${paintClock.toString()})(${JSON.stringify(timeZone)},${JSON.stringify({ root: ROOT_ID, text: TEXT_ID })},${formatClock.toString()})`,
        }}
      />
    </span>
  )
}
