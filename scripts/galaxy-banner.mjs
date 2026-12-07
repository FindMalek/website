// Renders the homepage banner (components/site/cosmos/galaxy-banner.tsx and
// galaxy-shader.ts) to static PNGs for places that can't run WebGL: the Open
// Graph cards and the GitHub profile header. Same GLSL, run on the CPU: the
// frame a 1440x900 laptop shows once the Big Bang has finished, with reduced
// motion's fixed uTime, 2px dither cells, the bottom fade mask and the
// starfield behind it.
//
//   node scripts/galaxy-banner.mjs
//
// assets/og/galaxy-dark.png and galaxy-light.png are 1200x630 for the cards.
// assets/og/galaxy-readme.png is the 880px wide crop FindMalek/FindMalek
// copies into its profile header.

import { mkdirSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { deflateSync } from "node:zlib"

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "og")

// The site's reference viewport: banner height is min(92vh, 860px).
const VIEWPORT = { width: 1440, height: 900 }
const BANNER_HEIGHT = Math.min(0.92 * VIEWPORT.height, 860)
const CELL = 2
const TIME = 40

const THEMES = {
  dark: {
    background: [10, 10, 10],
    stars: 2300,
    starColor: (tint) =>
      tint > 0.9
        ? [255, 226, 196]
        : tint > 0.55
          ? [196, 214, 255]
          : [240, 244, 255],
    starAlpha: 1,
  },
  light: {
    background: [250, 250, 250],
    stars: 5200,
    starColor: () => [30, 34, 48],
    starAlpha: 0.55,
  },
}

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

// main() of the fragment shader with uBirth 1, uMouse 0 and uPixel 1, so
// one fragment is one dither cell. Returns premultiplied rgb and alpha.
function shade(fragX, fragY, res, dark) {
  const wide = res[0] / res[1] > 1.4
  const center = wide ? [0.54, 0.14] : [0.2, 0.36]
  const scale = wide ? 1 : 2.1
  const ux = (Math.floor(fragX) + 0.5 - 0.5 * res[0]) / res[1]
  const uy = (Math.floor(fragY) + 0.5 - 0.5 * res[1]) / res[1]

  const tilt = 0.42
  const dx = ux - center[0]
  const dy = uy - center[1]
  // GLSL's mat2(c, -s, s, c) is column-major.
  const px = (Math.cos(tilt) * dx + Math.sin(tilt) * dy) * 1.55 * scale
  const py =
    ((-Math.sin(tilt) * dx + Math.cos(tilt) * dy) / 0.42) * 1.55 * scale

  const r = Math.hypot(px, py)
  const a = Math.atan2(py, px)
  const swirl = Math.log(r + 0.02) * 4.2
  const arms = Math.pow(
    0.5 + 0.5 * Math.sin(2 * a - swirl * 1.15 + TIME * 0.06),
    3
  )
  const qx = Math.cos(a + TIME * 0.02) * r
  const qy = Math.sin(a + TIME * 0.02) * r
  const n = fbm(qx * 3.2 + swirl * 0.35, qy * 3.2 + swirl * 0.35)
  const dust = fbm(qx * 7 - swirl * 0.5 + 11, qy * 7 - swirl * 0.5 + 11)
  const disc = Math.exp(-r * 1.9) * smoothstep(0, 0.12, r)
  const core = Math.exp(-r * r * 260) * 1.3 + Math.exp(-r * 13) * 0.4
  const galaxy =
    core + disc * arms * (0.25 + 1.25 * n) - disc * dust * 0.3 + disc * n * 0.18

  const hx = ux + TIME * 0.006
  let haze = fbm(hx * 1.5 + 3, uy * 1.5 + 3) * fbm(hx * 3.1 - 7, uy * 3.1 - 7)
  haze *= smoothstep(1.3, 0.1, Math.hypot(ux + 0.2, uy - 0.15))
  const density = galaxy + haze * 0.42

  const tone = clamp(
    Math.floor(clamp(density, 0, 1.2) * 4 + bayer8(fragX, fragY)) / 4,
    0,
    1
  )
  const heat = clamp(core * 1.4, 0, 1)
  const blue = [0.45, 0.62, 1.0]
  const white = [0.96, 0.97, 1.0]
  const ink = [0.12, 0.15, 0.24]
  const inkBlue = [0.16, 0.3, 0.75]
  const color = [0, 1, 2].map((i) =>
    dark ? mix(blue[i], white[i], heat) : mix(inkBlue[i], ink[i], heat)
  )
  const alpha = tone * (dark ? 0.9 : 0.42)
  return { color, alpha }
}

function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// The reference viewport scaled to `width`, cropped to `height` from the top.
function render(width, height, theme) {
  const dark = theme === "dark"
  const { background, stars, starColor, starAlpha } = THEMES[theme]
  const k = width / VIEWPORT.width
  const bannerPx = BANNER_HEIGHT * k
  const res = [Math.round(width / CELL), Math.round(bannerPx / CELL)]
  const pixels = new Float32Array(width * height * 3)
  for (let i = 0; i < width * height; i++) pixels.set(background, i * 3)

  // Starfield with reduced motion: fixed twinkle of 0.8, three depths.
  const random = mulberry32(dark ? 256 : 512)
  const count = Math.round((width * height) / stars)
  for (let i = 0; i < count; i++) {
    const depth = random() < 0.7 ? 0 : random() < 0.75 ? 1 : 2
    const x = random() * width
    const y = random() * height
    const radius = [0.45, 0.8, 1.25][depth] * (0.7 + 0.45 * random())
    const rgb = starColor(random())
    const alpha = [0.45, 0.7, 0.95][depth] * 0.8 * starAlpha
    for (let py = Math.floor(y - radius); py <= y + radius; py++) {
      for (let px = Math.floor(x - radius); px <= x + radius; px++) {
        if (px < 0 || py < 0 || px >= width || py >= height) continue
        const d = Math.hypot(px + 0.5 - x, py + 0.5 - y)
        const cover =
          clamp(radius + 0.5 - d, 0, 1) * Math.min(1, Math.PI * radius * radius)
        const o = (py * width + px) * 3
        for (let c = 0; c < 3; c++)
          pixels[o + c] = mix(pixels[o + c], rgb[c], alpha * cover)
      }
    }
  }

  // The banner, faded out by mask-image: black 35%, transparent at 100%.
  for (let row = 0; row * CELL < height; row++) {
    const fragY = res[1] - row - 0.5
    for (let col = 0; col < res[0]; col++) {
      const { color, alpha } = shade(col + 0.5, fragY, res, dark)
      if (!alpha) continue
      for (let y = row * CELL; y < Math.min(height, (row + 1) * CELL); y++) {
        const mask = clamp(1 - (y / bannerPx - 0.35) / 0.65, 0, 1)
        for (let x = col * CELL; x < (col + 1) * CELL; x++) {
          const o = (y * width + x) * 3
          for (let c = 0; c < 3; c++) {
            pixels[o + c] = mix(pixels[o + c], color[c] * 255, alpha * mask)
          }
        }
      }
    }
  }
  return pixels
}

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

function encodePng(pixels, width, height) {
  const raw = Buffer.alloc((width * 3 + 1) * height)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width * 3; x++) {
      raw[y * (width * 3 + 1) + 1 + x] = clamp(
        Math.round(pixels[y * width * 3 + x]),
        0,
        255
      )
    }
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header[8] = 8
  header[9] = 2
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ])
}

mkdirSync(OUT, { recursive: true })
for (const [name, width, height, theme] of [
  ["galaxy-dark.png", 1200, 630, "dark"],
  ["galaxy-light.png", 1200, 630, "light"],
  ["galaxy-readme.png", 880, 380, "dark"],
]) {
  const png = encodePng(render(width, height, theme), width, height)
  writeFileSync(join(OUT, name), png)
  console.log(`wrote assets/og/${name} (${(png.length / 1024).toFixed(1)} KB)`)
}
