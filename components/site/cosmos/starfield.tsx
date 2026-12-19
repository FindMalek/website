"use client"

import { useEffect, useRef } from "react"

import { track } from "@/lib/track"

import { useCosmosEnv } from "@/components/site/cosmos/use-cosmos-env"

interface Star {
  x: number
  y: number
  r: number
  depth: number
  phase: number
  speed: number
  tint: number
}

interface Shooter {
  x: number
  y: number
  vx: number
  vy: number
  life: number
}

interface Nova {
  x: number
  y: number
  age: number
  duration: number
}

const ALPHA_STEPS = 16
const COLUMN_DIM = 0.25
const COLUMN_FADE = 40

const INTERACTIVE =
  "a,button,input,textarea,select,label,[role=button],[role=radio]"

function rand(min: number, max: number) {
  return min + Math.random() * (max - min)
}

// A fixed sky behind every page: three depths of stars that drift at
// different speeds as you scroll, the odd shooting star, and a supernova
// now and then. Clicking empty sky sets one off where you clicked.
export function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { dark, reduceMotion } = useCosmosEnv()

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    let width = 0
    let height = 0
    let dpr = 1
    let stars: Star[] = []
    const shooters: Shooter[] = []
    const novas: Nova[] = []
    let raf = 0
    let last = performance.now()
    let nextShooter = last + rand(4000, 9000)
    let nextNova = last + rand(18000, 32000)
    let columnLeft = 0
    let columnRight = 0

    // Stars behind the text column are dimmed so a bright one never reads as a stray full stop.
    const measureColumn = () => {
      columnLeft = 0
      columnRight = 0
      const column = document.querySelector<HTMLElement>("[data-text-column]")
      if (!column) return
      const rect = column.getBoundingClientRect()
      // A column as wide as the screen would dim the whole sky.
      if (rect.width >= document.documentElement.clientWidth) return
      const style = getComputedStyle(column)
      columnLeft = rect.left + parseFloat(style.paddingLeft)
      columnRight = rect.right - parseFloat(style.paddingRight)
    }

    const columnDim = (x: number) => {
      if (columnRight === 0) return 1
      const outside = Math.max(columnLeft - x, x - columnRight)
      if (outside >= COLUMN_FADE) return 1
      if (outside <= 0) return COLUMN_DIM
      return COLUMN_DIM + (1 - COLUMN_DIM) * (outside / COLUMN_FADE)
    }

    const seed = () => {
      const count = Math.round((width * height) / (dark ? 2300 : 5200))
      stars = Array.from({ length: count }, () => {
        const depth = Math.random() < 0.7 ? 0 : Math.random() < 0.75 ? 1 : 2
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: [0.45, 0.8, 1.25][depth] * rand(0.7, 1.15),
          depth,
          phase: Math.random() * Math.PI * 2,
          speed: rand(0.4, 1.6),
          tint: Math.random(),
        }
      })
    }

    const resize = () => {
      const nextWidth = window.innerWidth
      const nextHeight = window.innerHeight
      // Mobile URL bars resize the viewport while scrolling; only a width
      // change gets a new sky, a height change just stretches this one.
      const reseed = nextWidth !== width || stars.length === 0
      if (!reseed && height > 0) {
        const ratio = nextHeight / height
        for (const star of stars) star.y *= ratio
      }
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = nextWidth
      height = nextHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (reseed) seed()
      measureColumn()
      if (reduceMotion) frame(performance.now())
    }

    // One prebuilt colour and one path per alpha step keeps a frame at 48 fill() calls at most.
    const tints = dark
      ? ["240, 244, 255", "196, 214, 255", "255, 226, 196"]
      : ["30, 34, 48", "30, 34, 48", "30, 34, 48"]
    const alphaScale = dark ? 1 : 0.55
    const palette = tints.flatMap((rgb) =>
      Array.from(
        { length: ALPHA_STEPS },
        (_, i) => `rgba(${rgb}, ${((i + 1) / ALPHA_STEPS) * alphaScale})`
      )
    )
    const buckets: number[][] = palette.map(() => [])
    const tintIndex = (tint: number) => (tint > 0.9 ? 2 : tint > 0.55 ? 1 : 0)

    const drawNova = (nova: Nova) => {
      const t = nova.age / nova.duration
      const rise = Math.min(1, t / 0.12)
      const fade = 1 - Math.max(0, (t - 0.12) / 0.88)
      const intensity = rise * fade * fade
      const core = 2 + 10 * intensity
      const glow = ctx.createRadialGradient(
        nova.x,
        nova.y,
        0,
        nova.x,
        nova.y,
        core * 6
      )
      const base = dark ? "200, 220, 255" : "40, 70, 160"
      glow.addColorStop(0, `rgba(255, 255, 255, ${0.95 * intensity})`)
      glow.addColorStop(0.15, `rgba(${base}, ${0.55 * intensity})`)
      glow.addColorStop(1, `rgba(${base}, 0)`)
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(nova.x, nova.y, core * 6, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = `rgba(${base}, ${0.5 * intensity})`
      ctx.lineWidth = 1
      const spike = core * 9
      ctx.beginPath()
      ctx.moveTo(nova.x - spike, nova.y)
      ctx.lineTo(nova.x + spike, nova.y)
      ctx.moveTo(nova.x, nova.y - spike)
      ctx.lineTo(nova.x, nova.y + spike)
      ctx.stroke()

      // The shell keeps expanding after the flash is gone.
      const shell = 8 + t * 140
      ctx.strokeStyle = `rgba(${base}, ${0.35 * (1 - t)})`
      ctx.lineWidth = 1.2 * (1 - t) + 0.2
      ctx.beginPath()
      ctx.arc(nova.x, nova.y, shell, 0, Math.PI * 2)
      ctx.stroke()
    }

    const frame = (now: number) => {
      // Slow drift; 30fps is plenty, like the galaxy.
      if (!reduceMotion && now - last < 33) {
        raf = requestAnimationFrame(frame)
        return
      }
      const dt = Math.min(64, now - last)
      last = now
      const scroll = window.scrollY
      ctx.clearRect(0, 0, width, height)

      for (const bucket of buckets) bucket.length = 0
      stars.forEach((star, index) => {
        const twinkle = reduceMotion
          ? 0.8
          : 0.55 + 0.45 * Math.sin(now * 0.001 * star.speed + star.phase)
        const alpha =
          [0.45, 0.7, 0.95][star.depth] * twinkle * columnDim(star.x)
        const step = Math.max(0, Math.round(alpha * ALPHA_STEPS) - 1)
        buckets[tintIndex(star.tint) * ALPHA_STEPS + step].push(index)
      })
      buckets.forEach((bucket, colour) => {
        if (bucket.length === 0) return
        ctx.fillStyle = palette[colour]
        ctx.beginPath()
        for (const index of bucket) {
          const star = stars[index]
          const drift = scroll * [0.02, 0.05, 0.1][star.depth]
          const y = (((star.y - drift) % height) + height) % height
          ctx.moveTo(star.x + star.r, y)
          ctx.arc(star.x, y, star.r, 0, Math.PI * 2)
        }
        ctx.fill()
      })

      if (!reduceMotion && dark && now > nextShooter) {
        const fromLeft = Math.random() < 0.5
        shooters.push({
          x: fromLeft ? rand(0, width * 0.5) : rand(width * 0.5, width),
          y: rand(0, height * 0.35),
          vx: (fromLeft ? 1 : -1) * rand(0.7, 1.1),
          vy: rand(0.25, 0.45),
          life: 1,
        })
        nextShooter = now + rand(7000, 15000)
      }

      for (let i = shooters.length - 1; i >= 0; i--) {
        const s = shooters[i]
        s.x += s.vx * dt
        s.y += s.vy * dt
        s.life -= dt / 900
        if (s.life <= 0) {
          shooters.splice(i, 1)
          continue
        }
        const tail = 90
        const len = Math.hypot(s.vx, s.vy)
        const gradient = ctx.createLinearGradient(
          s.x,
          s.y,
          s.x - (s.vx / len) * tail,
          s.y - (s.vy / len) * tail
        )
        gradient.addColorStop(0, `rgba(235, 242, 255, ${0.9 * s.life})`)
        gradient.addColorStop(1, "rgba(235, 242, 255, 0)")
        ctx.strokeStyle = gradient
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(s.x, s.y)
        ctx.lineTo(s.x - (s.vx / len) * tail, s.y - (s.vy / len) * tail)
        ctx.stroke()
      }

      if (!reduceMotion && now > nextNova) {
        novas.push({
          x: rand(width * 0.08, width * 0.92),
          y: rand(height * 0.08, height * 0.6),
          age: 0,
          duration: 3600,
        })
        nextNova = now + rand(25000, 45000)
      }

      for (let i = novas.length - 1; i >= 0; i--) {
        const nova = novas[i]
        nova.age += dt
        if (nova.age >= nova.duration) {
          novas.splice(i, 1)
          continue
        }
        drawNova(nova)
      }

      if (!reduceMotion) raf = requestAnimationFrame(frame)
    }

    const onPointerDown = (event: PointerEvent) => {
      if (reduceMotion || event.button !== 0 || event.pointerType !== "mouse")
        return
      const target = event.target as Element | null
      if (target?.closest(INTERACTIVE)) return
      // The dock and dialogs sit in the bottom band and over the sky.
      if (target?.closest("#dock,[role=dialog]")) return
      if (event.clientY > window.innerHeight - 80) return
      if (window.getSelection()?.toString()) return
      // Only empty sky: skip clicks that land on text or cards.
      if (
        target &&
        target !== document.body &&
        target.closest(
          "main p, main li, main h1, main h2, main h3, main img, footer"
        )
      )
        return
      novas.push({ x: event.clientX, y: event.clientY, age: 0, duration: 3000 })
      track("supernova")
      if (novas.length > 6) novas.shift()
    }

    const onVisibility = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }

    resize()
    raf = requestAnimationFrame(frame)
    window.addEventListener("resize", resize)
    window.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("visibilitychange", onVisibility)
    const redrawStill = () => frame(performance.now())
    if (reduceMotion) {
      window.addEventListener("scroll", redrawStill, { passive: true })
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", resize)
      window.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("visibilitychange", onVisibility)
      window.removeEventListener("scroll", redrawStill)
    }
  }, [dark, reduceMotion])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-20 h-full w-full print:hidden"
    />
  )
}
