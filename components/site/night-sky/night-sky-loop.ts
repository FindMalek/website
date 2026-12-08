import { createRenderer } from "@/components/site/night-sky/renderer"

// Hand down with a thread of smoke going up: the frame the stills show.
export const STILL_T = 3

const FRAME_MS = 1000 / 30

function readGround(): [number, number, number] {
  const probe = document.createElement("canvas")
  probe.width = 1
  probe.height = 1
  const ctx = probe.getContext("2d", { willReadFrequently: true })
  if (!ctx) return [0, 0, 0]
  ctx.fillStyle = getComputedStyle(document.body).backgroundColor
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return [r / 255, g / 255, b / 255]
}

export function startNightSky(
  canvas: HTMLCanvasElement,
  root: HTMLElement,
  onReady: () => void,
  onFail: () => void
): () => void {
  let renderer = createRenderer(canvas)
  if (!renderer) {
    onFail()
    return () => {}
  }

  const html = document.documentElement
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
  const nowPlaying = root.closest("footer")?.querySelector("[data-now-playing]")
  let dark = html.classList.contains("dark")
  let ground = readGround()
  let note = !!nowPlaying?.firstElementChild
  let visible = false
  let raf = 0
  let last = 0
  let t = STILL_T
  let ready = false

  const rise = () => {
    const rect = root.getBoundingClientRect()
    const progress = (window.innerHeight - rect.top) / rect.height
    return Math.min(1, Math.max(0, progress))
  }

  const draw = () => {
    if (!renderer) return
    renderer.draw({
      t: motion.matches ? STILL_T : t,
      rise: motion.matches ? 1 : rise(),
      dark,
      note,
      ground,
    })
    if (!ready) {
      ready = true
      onReady()
    }
  }

  const tick = (now: number) => {
    raf = 0
    if (!visible || document.hidden || motion.matches) return
    raf = requestAnimationFrame(tick)
    const dt = now - last
    if (dt < FRAME_MS - 2) return
    last = now
    t += Math.min(dt, 100) / 1000
    draw()
  }

  const wake = () => {
    if (!renderer) return
    if (motion.matches) {
      draw()
      return
    }
    if (!raf && visible && !document.hidden) {
      last = performance.now() - FRAME_MS
      raf = requestAnimationFrame(tick)
    }
  }

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    wake()
  })
  io.observe(root)

  const themeObserver = new MutationObserver(() => {
    const next = html.classList.contains("dark")
    if (next === dark) return
    dark = next
    // The background colour switches with the class; read it once it has.
    requestAnimationFrame(() => {
      ground = readGround()
      if (motion.matches || !raf) draw()
    })
  })
  themeObserver.observe(html, { attributes: true, attributeFilter: ["class"] })

  const noteObserver = new MutationObserver(() => {
    note = !!nowPlaying?.firstElementChild
    if (motion.matches) draw()
  })
  if (nowPlaying) noteObserver.observe(nowPlaying, { childList: true })

  const sizeObserver = new ResizeObserver(() => {
    renderer?.resize()
    draw()
  })
  sizeObserver.observe(canvas)

  const onLost = (event: Event) => {
    // Without preventDefault the browser never fires webglcontextrestored.
    event.preventDefault()
    cancelAnimationFrame(raf)
    raf = 0
    renderer = null
    ready = false
    onFail()
  }
  const onRestored = () => {
    renderer = createRenderer(canvas)
    if (!renderer) return
    draw()
    wake()
  }
  canvas.addEventListener("webglcontextlost", onLost)
  canvas.addEventListener("webglcontextrestored", onRestored)
  document.addEventListener("visibilitychange", wake)
  motion.addEventListener("change", wake)

  draw()

  function stop() {
    cancelAnimationFrame(raf)
    raf = 0
    io.disconnect()
    themeObserver.disconnect()
    noteObserver.disconnect()
    sizeObserver.disconnect()
    canvas.removeEventListener("webglcontextlost", onLost)
    canvas.removeEventListener("webglcontextrestored", onRestored)
    document.removeEventListener("visibilitychange", wake)
    motion.removeEventListener("change", wake)
    renderer?.destroy()
    renderer = null
  }

  return stop
}
