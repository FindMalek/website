// The GLSL helpers of galaxy-shader.ts, ported to run on the CPU.

const fract = (x) => x - Math.floor(x)
export const mix = (a, b, t) => a + (b - a) * t
export const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
export const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}

function hash(x, y) {
  let px = fract(x * 123.34)
  let py = fract(y * 456.21)
  const d = px * (px + 45.32) + py * (py + 45.32)
  px += d
  py += d
  return fract(px * py)
}

function noise(x, y) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  return mix(
    mix(hash(ix, iy), hash(ix + 1, iy), ux),
    mix(hash(ix, iy + 1), hash(ix + 1, iy + 1), ux),
    uy
  )
}

// GLSL mat2(0.8, -0.6, 0.6, 0.8) is column-major.
export function fbm(x, y) {
  let v = 0
  let a = 0.5
  for (let i = 0; i < 5; i++) {
    v += a * noise(x, y)
    const nx = 0.8 * x + 0.6 * y
    const ny = -0.6 * x + 0.8 * y
    x = nx * 2.03
    y = ny * 2.03
    a *= 0.5
  }
  return v
}

function bayer2(x, y) {
  x = Math.floor(x)
  y = Math.floor(y)
  return fract(x * 0.5 + y * y * 0.75)
}
const bayer4 = (x, y) => bayer2(0.5 * x, 0.5 * y) * 0.25 + bayer2(x, y)
export const bayer8 = (x, y) => bayer4(0.5 * x, 0.5 * y) * 0.25 + bayer2(x, y)

export function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
