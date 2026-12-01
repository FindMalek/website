// Bakes the background of every Open Graph card: the site's dithered spiral
// galaxy (a CPU port of components/site/cosmos/galaxy-shader.ts, frozen at
// uTime 40 with the birth animation finished) plus a seeded starfield.
// Satori cannot run WebGL, so the cards draw this PNG instead.
//
//   node scripts/og-texture.mjs   ->   assets/og/galaxy.png

import { mkdirSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { deflateSync } from "node:zlib"

const WIDTH = 1200
const HEIGHT = 630
const CELL = 2
const LEVELS = 4
const TIME = 40
const CENTER = [0.5, 0.02]
const SCALE = 0.95
// Opacity of the brightest tone over the card background.
const MAX_ALPHA = 0.82

const BACKGROUND = [10, 10, 10]
const INK = [236, 238, 242]

const fract = (x) => x - Math.floor(x)
const mix = (a, b, t) => a + (b - a) * t
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
const smoothstep = (e0, e1, x) => {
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
function fbm(x, y) {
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
const bayer8 = (x, y) => bayer4(0.5 * x, 0.5 * y) * 0.25 + bayer2(x, y)

function galaxyDensity(ux, uy) {
  const tilt = 0.42
  const c = Math.cos(tilt)
  const s = Math.sin(tilt)
  const dx = ux - CENTER[0]
  const dy = uy - CENTER[1]
  const px = (c * dx + s * dy) * 1.55 * SCALE
  const py = ((-s * dx + c * dy) / 0.42) * 1.55 * SCALE

  const r = Math.hypot(px, py)
  const a = Math.atan2(py, px)
  const t = TIME

  const swirl = Math.log(r + 0.02) * 4.2
  const arms = Math.pow(
    0.5 + 0.5 * Math.sin(2 * a - swirl * 1.15 + t * 0.06),
    3
  )

  const qx = Math.cos(a + t * 0.02) * r
  const qy = Math.sin(a + t * 0.02) * r
  const n = fbm(qx * 3.2 + swirl * 0.35, qy * 3.2 + swirl * 0.35)
  const dust = fbm(qx * 7 - swirl * 0.5 + 11, qy * 7 - swirl * 0.5 + 11)

  const disc = Math.exp(-r * 1.9) * smoothstep(0, 0.12, r)
  const core = Math.exp(-r * r * 260) * 1.3 + Math.exp(-r * 13) * 0.4
  const galaxy =
    core + disc * arms * (0.25 + 1.25 * n) - disc * dust * 0.3 + disc * n * 0.18

  const hx = ux + t * 0.006
  let haze = fbm(hx * 1.5 + 3, uy * 1.5 + 3) * fbm(hx * 3.1 - 7, uy * 3.1 - 7)
  haze *= smoothstep(1.3, 0.1, Math.hypot(ux - 0.2, uy - 0.15))
  // Keeps the left of the card, where the title sits, close to black.
  haze *= smoothstep(-0.35, 0.45, ux)

  return galaxy + haze * 0.42
}

// Seeded so rebuilding the texture never changes the committed PNG.
function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const cols = WIDTH / CELL
const rows = HEIGHT / CELL
const tones = new Uint8Array(cols * rows)

const toneAt = (density, col, row) =>
  clamp(
    Math.floor(clamp(density, 0, 1.2) * LEVELS + bayer8(col, row)),
    0,
    LEVELS
  )

for (let row = 0; row < rows; row++) {
  // gl_FragCoord has y pointing up.
  const fy = rows - 1 - row
  const uy = (fy * CELL + CELL / 2 - HEIGHT / 2) / HEIGHT
  for (let col = 0; col < cols; col++) {
    const ux = (col * CELL + CELL / 2 - WIDTH / 2) / HEIGHT
    tones[row * cols + col] = toneAt(galaxyDensity(ux, uy), col, fy)
  }
}

const setTone = (col, row, tone) => {
  if (col < 0 || row < 0 || col >= cols || row >= rows) return
  const i = row * cols + col
  tones[i] = Math.max(tones[i], tone)
}

const random = mulberry32(256)

// Field stars, thinning out towards the title on the left.
for (let i = 0; i < 420; i++) {
  const col = Math.floor(Math.pow(random(), 0.8) * cols)
  const row = Math.floor(random() * rows)
  const roll = random()
  setTone(col, row, roll > 0.93 ? 3 : roll > 0.6 ? 2 : 1)
}

// A few bright stars with diffraction spikes.
for (const [x, y, arm] of [
  [0.64, 0.12, 3],
  [0.93, 0.78, 2],
  [0.47, 0.86, 2],
  [0.86, 0.2, 2],
]) {
  const col = Math.round(x * cols)
  const row = Math.round(y * rows)
  setTone(col, row, LEVELS)
  for (let k = 1; k <= arm; k++) {
    const tone = k === arm ? 2 : 3
    setTone(col + k, row, tone)
    setTone(col - k, row, tone)
    setTone(col, row + k, tone)
    setTone(col, row - k, tone)
  }
}

// One supernova: a dithered glow and its shell, like the starfield's novas.
{
  const cx = 0.955 * cols
  const cy = 0.42 * rows
  for (let row = Math.floor(cy - 24); row <= cy + 24; row++) {
    for (let col = Math.floor(cx - 24); col <= cx + 24; col++) {
      const d = Math.hypot(col - cx, row - cy)
      const glow =
        Math.exp(-(d * d) / 14) * 1.2 +
        Math.exp(-Math.pow((d - 15) / 1.6, 2)) * 0.28
      setTone(col, row, toneAt(glow, col, row))
    }
  }
}

const palette = Array.from({ length: LEVELS + 1 }, (_, tone) => {
  const alpha = (tone / LEVELS) * MAX_ALPHA
  return BACKGROUND.map((bg, c) => Math.round(mix(bg, INK[c], alpha)))
})

function crc32(buffer) {
  let crc = -1
  for (const byte of buffer) {
    crc ^= byte
    for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1))
  }
  return (crc ^ -1) >>> 0
}

function chunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, "ascii"), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([length, body, crc])
}

// Indexed PNG, one byte per pixel plus a filter byte per scanline.
const raw = Buffer.alloc((WIDTH + 1) * HEIGHT)
for (let y = 0; y < HEIGHT; y++) {
  const start = y * (WIDTH + 1)
  const toneRow = Math.floor(y / CELL) * cols
  for (let x = 0; x < WIDTH; x++) {
    raw[start + 1 + x] = tones[toneRow + Math.floor(x / CELL)]
  }
}

const header = Buffer.alloc(13)
header.writeUInt32BE(WIDTH, 0)
header.writeUInt32BE(HEIGHT, 4)
header[8] = 8
header[9] = 3
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", header),
  chunk("PLTE", Buffer.from(palette.flat())),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
])

const out = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "assets",
  "og",
  "galaxy.png"
)
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, png)
console.log(`wrote ${out} (${(png.length / 1024).toFixed(1)} KB)`)
