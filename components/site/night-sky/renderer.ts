import { NightSkyScene } from "@/components/site/night-sky/scene"
import { FRAGMENT, VERTEX } from "@/components/site/night-sky/shader"

export const CELL_CSS_PX = 2

declare global {
  interface Window {
    // Set only by scripts/night-sky-still.mjs, which reads the canvas back.
    nightSkyStill?: boolean
  }
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader)
    if (log && !gl.isContextLost()) console.warn("night sky shader:", log)
    gl.deleteShader(shader)
    return null
  }
  return shader
}

export type Frame = {
  t: number
  rise: number
  dark: boolean
  note: boolean
  ground: [number, number, number]
}

export type NightSkyRenderer = {
  resize(): void
  draw(frame: Frame): void
  ear(rise: number): [number, number] | null
  destroy(): void
}

export function createRenderer(
  canvas: HTMLCanvasElement
): NightSkyRenderer | null {
  const gl = canvas.getContext("webgl2", {
    premultipliedAlpha: true,
    antialias: false,
    alpha: true,
    preserveDrawingBuffer: window.nightSkyStill === true,
  })
  const source = document.createElement("canvas")
  const ctx = source.getContext("2d", { alpha: false })
  if (!gl || !ctx || gl.isContextLost()) return null

  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX)
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
  const program = gl.createProgram()
  if (!vs || !fs || !program) return null
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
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

  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

  const u = {
    scene: gl.getUniformLocation(program, "uScene"),
    res: gl.getUniformLocation(program, "uRes"),
    time: gl.getUniformLocation(program, "uTime"),
    dark: gl.getUniformLocation(program, "uDark"),
    ground: gl.getUniformLocation(program, "uGround"),
    galaxy: gl.getUniformLocation(program, "uGalaxy"),
    band: gl.getUniformLocation(program, "uBand"),
  }
  gl.uniform1i(u.scene, 0)

  // Same breakpoint as night-sky.css, so the layout and the height switch together.
  const narrowQuery = window.matchMedia("(max-width: 639px)")
  let scene: NightSkyScene | null = null

  const resize = () => {
    const { width, height } = canvas.getBoundingClientRect()
    const cols = Math.max(1, Math.round(width / CELL_CSS_PX))
    const rows = Math.max(1, Math.round(height / CELL_CSS_PX))
    const narrow = narrowQuery.matches
    if (
      scene &&
      scene.cols === cols &&
      scene.rows === rows &&
      scene.narrow === narrow
    )
      return
    canvas.width = cols
    canvas.height = rows
    source.width = cols
    source.height = rows
    gl.viewport(0, 0, cols, rows)
    scene = new NightSkyScene(cols, rows, narrow)
  }
  resize()

  return {
    resize,
    draw(frame) {
      if (!scene) return
      scene.draw(ctx, frame.t, frame.rise, frame)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source)
      gl.uniform2f(u.res, scene.cols, scene.rows)
      gl.uniform1f(u.time, 40 + frame.t)
      gl.uniform1f(u.dark, frame.dark ? 1 : 0)
      const [gx, gy, gr] = scene.galaxyCells()
      const ux = (gx - scene.cols / 2) / scene.rows
      const uy = (scene.rows / 2 - gy) / scene.rows
      gl.uniform3f(u.galaxy, ux, uy, gr / scene.rows)
      gl.uniform3f(u.band, ux, uy, -0.18)
      gl.uniform3f(u.ground, frame.ground[0], frame.ground[1], frame.ground[2])
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    ear(rise) {
      return scene?.ear(rise) ?? null
    },
    destroy() {
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      gl.deleteBuffer(buffer)
      gl.deleteTexture(texture)
    },
  }
}
