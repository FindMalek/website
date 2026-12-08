"use client"

import { useEffect, useRef, useState } from "react"

import { FRAGMENT, VERTEX } from "@/components/site/cosmos/galaxy-shader"
import { useCosmosEnv } from "@/components/site/cosmos/use-cosmos-env"

const BIRTH_MS = 2600
const SEEN_KEY = "cosmos:born"

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    // A lost context reports failure with no log; that isn't a shader bug.
    const log = gl.getShaderInfoLog(shader)
    if (log && !gl.isContextLost()) console.warn("galaxy shader:", log)
    gl.deleteShader(shader)
    return null
  }
  return shader
}

function alreadyBorn() {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1"
  } catch {
    return false
  }
}

function markBorn() {
  try {
    sessionStorage.setItem(SEEN_KEY, "1")
  } catch {}
}

// The homepage banner: a dithered galaxy that forms from a Big Bang the
// first time you land in a session, then turns slowly and leans toward the
// cursor. It fades into the page underneath.
export function GalaxyBanner() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { dark, reduceMotion } = useCosmosEnv()
  const [contexts, setContexts] = useState(0)

  // Without preventDefault the browser never restores a lost context.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const onLost = (event: Event) => event.preventDefault()
    const onRestored = () => setContexts((count) => count + 1)
    canvas.addEventListener("webglcontextlost", onLost)
    canvas.addEventListener("webglcontextrestored", onRestored)
    return () => {
      canvas.removeEventListener("webglcontextlost", onLost)
      canvas.removeEventListener("webglcontextrestored", onRestored)
    }
  }, [])

  const [idle, setIdle] = useState(false)

  // Compiling the shader is the heaviest main-thread work on the page, so it
  // waits until the browser is idle instead of racing hydration.
  useEffect(() => {
    const ready = () => setIdle(true)
    if (typeof window.requestIdleCallback !== "function") {
      const timer = window.setTimeout(ready, 200)
      return () => window.clearTimeout(timer)
    }
    const handle = window.requestIdleCallback(ready, { timeout: 2000 })
    return () => window.cancelIdleCallback(handle)
  }, [])

  useEffect(() => {
    if (!idle) return
    const canvas = canvasRef.current
    const gl = canvas?.getContext("webgl2", {
      premultipliedAlpha: true,
      antialias: false,
      alpha: true,
    })
    if (!canvas || !gl || gl.isContextLost()) return

    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
    const program = gl.createProgram()
    if (!vs || !fs || !program) return
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    )
    const position = gl.getAttribLocation(program, "position")
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const u = {
      res: gl.getUniformLocation(program, "uRes"),
      time: gl.getUniformLocation(program, "uTime"),
      birth: gl.getUniformLocation(program, "uBirth"),
      mouse: gl.getUniformLocation(program, "uMouse"),
      dark: gl.getUniformLocation(program, "uDark"),
      pixel: gl.getUniformLocation(program, "uPixel"),
      center: gl.getUniformLocation(program, "uCenter"),
      scale: gl.getUniformLocation(program, "uScale"),
      shield: gl.getUniformLocation(program, "uShield"),
    }

    // One fragment per dither cell: the canvas is drawn at cell resolution
    // and scaled up with image-rendering: pixelated, same look, far fewer
    // fragments than shading every device pixel.
    const CELL_CSS_PX = 2
    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect()
      canvas.width = Math.max(1, Math.round(width / CELL_CSS_PX))
      canvas.height = Math.max(1, Math.round(height / CELL_CSS_PX))
      gl.viewport(0, 0, canvas.width, canvas.height)
      // Dims the galaxy behind the 640px bio column so the text stays readable.
      const half = Math.max(0, Math.min(320, width / 2 - 20)) + 8
      const tall = Math.max(1, height)
      gl.uniform4f(
        u.shield,
        half / tall,
        (half + 72) / tall,
        0.5 - 200 / tall,
        0.5 - 280 / tall
      )
    }
    resize()

    const skipBirth = reduceMotion || alreadyBorn()
    let born = skipBirth
    let lastDraw = 0
    const start = performance.now()
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
    let visible = true
    let raf = 0

    const draw = (now: number) => {
      if (gl.isContextLost()) return
      // After the Big Bang the galaxy turns slowly; 30fps is plenty.
      if (born && !reduceMotion && now - lastDraw < 33) {
        if (visible && !document.hidden) raf = requestAnimationFrame(draw)
        return
      }
      lastDraw = now
      const elapsed = now - start
      const birth = skipBirth ? 1 : Math.min(1, elapsed / BIRTH_MS)
      if (birth >= 1 && !born) {
        born = true
        markBorn()
      }
      mouse.x += (mouse.tx - mouse.x) * 0.04
      mouse.y += (mouse.ty - mouse.y) * 0.04

      const wide = canvas.width / canvas.height > 1.4
      gl.uniform2f(u.res, canvas.width, canvas.height)
      gl.uniform1f(u.time, reduceMotion ? 40 : 40 + now / 1000)
      gl.uniform1f(u.birth, 1 - Math.pow(1 - birth, 3))
      gl.uniform2f(u.mouse, mouse.x, mouse.y)
      gl.uniform1f(u.dark, dark ? 1 : 0)
      gl.uniform1f(u.pixel, 1)
      gl.uniform2f(u.center, wide ? 0.54 : 0.2, wide ? 0.14 : 0.36)
      gl.uniform1f(u.scale, wide ? 1 : 2.1)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      if (!reduceMotion && visible && !document.hidden) {
        raf = requestAnimationFrame(draw)
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      mouse.tx = event.clientX / window.innerWidth - 0.5
      mouse.ty = 0.5 - event.clientY / window.innerHeight
    }

    const restart = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(draw)
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) restart()
    })
    observer.observe(canvas)

    const onResize = () => {
      resize()
      if (reduceMotion) restart()
    }

    // Objects from before a loss are dead after restore; deleting them only logs GL errors.
    let stale = false
    const onLost = () => {
      stale = true
    }

    raf = requestAnimationFrame(draw)
    canvas.addEventListener("webglcontextlost", onLost)
    window.addEventListener("resize", onResize)
    window.addEventListener("pointermove", onPointerMove, { passive: true })
    document.addEventListener("visibilitychange", restart)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener("resize", onResize)
      window.removeEventListener("pointermove", onPointerMove)
      document.removeEventListener("visibilitychange", restart)
      canvas.removeEventListener("webglcontextlost", onLost)
      if (stale) return
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      gl.deleteBuffer(buffer)
    }
  }, [dark, reduceMotion, contexts, idle])

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[min(92vh,860px)] w-screen -translate-x-1/2 [mask-image:linear-gradient(to_bottom,black_35%,transparent)] print:hidden"
    >
      <canvas
        ref={canvasRef}
        className="h-full w-full [image-rendering:pixelated]"
      />
    </div>
  )
}
