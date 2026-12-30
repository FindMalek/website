// Renders the homepage galaxy to a looping GIF for the email signature, since
// mail clients run neither WebGL nor CSS animations.
//
//   node scripts/signature-galaxy.mjs

import { mkdirSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import {
  bayer8,
  clamp,
  fbm,
  mix,
  mulberry32,
  smoothstep,
} from "./galaxy-math.mjs"

const OUT = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "public",
  "signature"
)

// Shown at 320x80, which fits the narrowest phone inbox without scaling.
const COLS = 320
const ROWS = 80
const CELL = 2
const FRAMES = 72
const FRAME_CS = 14
const LEVELS = 4
const CENTER = [1.15, 0.02]
const ZOOM = 0.95

const BACKGROUND = [10, 10, 10]
const BLUE = [115, 158, 255]
const WHITE = [245, 247, 255]

const PALETTE = [BACKGROUND]
for (const heat of [0, 0.5, 1]) {
  for (let tone = 1; tone <= LEVELS; tone++) {
    const alpha = (tone / LEVELS) * 0.9
    PALETTE.push(
      BACKGROUND.map((c, i) =>
        Math.round(mix(c, mix(BLUE[i], WHITE[i], heat), alpha))
      )
    )
  }
}
const TRANSPARENT = PALETTE.length

const random = mulberry32(21)
const STARS = Array.from({ length: 85 }, () => ({
  cell: Math.floor(random() * ROWS) * COLS + Math.floor(random() * COLS),
  tone: 1 + Math.floor(random() * 3),
  phase: random() * Math.PI * 2,
}))

function density(col, row, loop) {
  const ux = (col + 0.5 - COLS / 2) / ROWS
  const uy = (ROWS / 2 - row - 0.5) / ROWS
  const tilt = 0.3
  const dx = ux - CENTER[0]
  const dy = uy - CENTER[1]
  const px = (Math.cos(tilt) * dx + Math.sin(tilt) * dy) * ZOOM
  const py = ((-Math.sin(tilt) * dx + Math.cos(tilt) * dy) / 0.42) * ZOOM
  const r = Math.hypot(px, py)
  const a = Math.atan2(py, px)
  const swirl = Math.log(r + 0.02) * 4.2
  const arms = Math.pow(
    0.5 + 0.5 * Math.sin(2 * a - swirl * 1.15 + loop * Math.PI * 2),
    3
  )

  // The two arms repeat after half a turn but the noise does not, so the
  // noise fades into a copy of itself half a turn behind.
  const clouds = (turn) => {
    const qx = Math.cos(a + turn * Math.PI) * r
    const qy = Math.sin(a + turn * Math.PI) * r
    return [
      fbm(qx * 3.2 + swirl * 0.35, qy * 3.2 + swirl * 0.35),
      fbm(qx * 7 - swirl * 0.5 + 11, qy * 7 - swirl * 0.5 + 11),
    ]
  }
  const now = clouds(loop)
  const before = clouds(loop - 1)
  const n = mix(now[0], before[0], loop)
  const dust = mix(now[1], before[1], loop)

  const disc = Math.exp(-r * 1.9) * smoothstep(0, 0.12, r)
  const core = Math.exp(-r * r * 260) * 1.3 + Math.exp(-r * 13) * 0.4
  const galaxy =
    core + disc * arms * (0.25 + 1.25 * n) - disc * dust * 0.3 + disc * n * 0.18
  return { value: galaxy * 1.25, heat: clamp(core * 1.4, 0, 1) }
}

// Outlook on Windows ignores border-radius, so the corners are cut into the
// image itself. Cells left transparent in the first frame are never painted.
const RADIUS = 7
const CORNERS = Array.from({ length: COLS * ROWS }, (_, i) => i).filter((i) => {
  const x = i % COLS
  const y = Math.floor(i / COLS)
  const dx = RADIUS - 0.5 - Math.min(x, COLS - 1 - x)
  const dy = RADIUS - 0.5 - Math.min(y, ROWS - 1 - y)
  return dx > 0 && dy > 0 && Math.hypot(dx, dy) > RADIUS
})

function renderCells(loop) {
  const cells = new Uint8Array(COLS * ROWS)
  for (const { cell, tone, phase } of STARS) {
    const twinkle = Math.sin(loop * Math.PI * 4 + phase) > 0.75 ? 1 : 0
    cells[cell] = 1 + LEVELS + clamp(tone - twinkle, 1, LEVELS) - 1
  }
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const { value, heat } = density(col, row, loop)
      const tone = clamp(
        Math.floor(clamp(value, 0, 1.2) * LEVELS + bayer8(col, row)),
        0,
        LEVELS
      )
      if (tone)
        cells[row * COLS + col] = 1 + Math.round(heat * 2) * LEVELS + tone - 1
    }
  }
  for (const i of CORNERS) cells[i] = TRANSPARENT
  return cells
}

function upscale(cells) {
  const width = COLS * CELL
  const pixels = new Uint8Array(width * ROWS * CELL)
  for (let i = 0; i < pixels.length; i++) {
    const x = Math.floor((i % width) / CELL)
    const y = Math.floor(i / width / CELL)
    pixels[i] = cells[y * COLS + x]
  }
  return pixels
}

function lzw(pixels, minCodeSize) {
  const clear = 1 << minCodeSize
  const bytes = []
  let bits = 0
  let bitCount = 0
  let size = minCodeSize + 1
  let next = clear + 2
  let table = new Map()
  const emit = (code) => {
    bits |= code << bitCount
    bitCount += size
    while (bitCount >= 8) {
      bytes.push(bits & 255)
      bits >>>= 8
      bitCount -= 8
    }
  }
  emit(clear)
  let prefix = pixels[0]
  for (let i = 1; i < pixels.length; i++) {
    const key = prefix * 256 + pixels[i]
    const known = table.get(key)
    if (known !== undefined) {
      prefix = known
      continue
    }
    emit(prefix)
    if (next === 4096) {
      emit(clear)
      table = new Map()
      size = minCodeSize + 1
      next = clear + 2
    } else {
      if (next === 1 << size) size++
      table.set(key, next++)
    }
    prefix = pixels[i]
  }
  emit(prefix)
  if (next === 1 << size && size < 12) size++
  emit(clear + 1)
  if (bitCount) bytes.push(bits & 255)
  return Buffer.from(bytes)
}

function subBlocks(data) {
  const parts = []
  for (let i = 0; i < data.length; i += 255) {
    const block = data.subarray(i, i + 255)
    parts.push(Buffer.from([block.length]), block)
  }
  return Buffer.concat([...parts, Buffer.from([0])])
}

const u16 = (value) => [value & 255, value >> 8]

function encodeGif(frames) {
  const width = COLS * CELL
  const height = ROWS * CELL
  const depth = Math.ceil(Math.log2(PALETTE.length + 1))
  const colors = Buffer.alloc(3 << depth)
  PALETTE.forEach((rgb, i) => colors.set(rgb, i * 3))
  const parts = [
    Buffer.from("GIF89a", "ascii"),
    Buffer.from([...u16(width), ...u16(height), 0xf0 | (depth - 1), 0, 0]),
    colors,
    Buffer.from([0x21, 0xff, 11]),
    Buffer.from("NETSCAPE2.0", "ascii"),
    Buffer.from([3, 1, 0, 0, 0]),
  ]
  frames.forEach((cells, i) => {
    const last = frames[i - 1]
    const delta = last
      ? cells.map((c, at) => (c === last[at] ? TRANSPARENT : c))
      : cells
    const [data] = [cells, delta]
      .map((source) => lzw(upscale(source), depth))
      .sort((a, b) => a.length - b.length)
    parts.push(
      Buffer.from([0x21, 0xf9, 4, 0x05, ...u16(FRAME_CS), TRANSPARENT, 0]),
      Buffer.from([0x2c, 0, 0, 0, 0, ...u16(width), ...u16(height), 0, depth]),
      subBlocks(data)
    )
  })
  return Buffer.concat([...parts, Buffer.from([0x3b])])
}

mkdirSync(OUT, { recursive: true })
const frames = Array.from({ length: FRAMES }, (_, i) => renderCells(i / FRAMES))
const gif = encodeGif(frames)
writeFileSync(join(OUT, "galaxy.gif"), gif)
console.log(`galaxy.gif ${(gif.length / 1024).toFixed(0)} KB`)
