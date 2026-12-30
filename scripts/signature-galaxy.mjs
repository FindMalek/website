// Renders the email signature banner to a looping GIF, since mail clients run
// neither WebGL nor CSS animations: the dithered Milky Way of the GitHub
// profile header, drifting behind the wordmark.
//
//   node scripts/signature-galaxy.mjs

import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { chromium } from "@playwright/test"

import {
  bayer8,
  clamp,
  fbm,
  mix,
  mulberry32,
  smoothstep,
} from "./galaxy-math.mjs"

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")
const OUT = join(ROOT, "public", "signature")

// Shown at 320x80, which fits the narrowest phone inbox without scaling.
const COLS = 160
const ROWS = 40
const CELL = 4
const WIDTH = COLS * CELL
const HEIGHT = ROWS * CELL
const FRAMES = 72
const FRAME_CS = 14
const DRIFT = 0.9

const WORDMARK = { text: "malek", size: 92, x: 26, baseline: 108 }

const TONES = [
  [10, 12, 17],
  [27, 41, 72],
  [36, 69, 135],
  [45, 98, 208],
  [91, 149, 247],
  [178, 207, 255],
]
const TOP = TONES.length - 1
const TEXT_STEPS = 6
const PALETTE = [
  ...TONES,
  ...Array.from({ length: TEXT_STEPS }, (_, i) =>
    TONES[0].map((c) => Math.round(mix(c, 250, (i + 1) / TEXT_STEPS)))
  ),
]
const TRANSPARENT = PALETTE.length

const random = mulberry32(21)
const STARS = Array.from({ length: 46 }, () => ({
  cell: Math.floor(random() * ROWS) * COLS + Math.floor(random() * COLS),
  tone: 2 + Math.floor(random() * 4),
  phase: random() * Math.PI * 2,
}))

// The drift never repeats, so it fades into a copy of itself one drift
// behind. Dividing by the blend's length keeps the contrast even throughout.
function drifting(field, loop) {
  const mean = 0.48
  const now = field(loop * DRIFT) - mean
  const before = field((loop - 1) * DRIFT) - mean
  return mean + ((1 - loop) * now + loop * before) / Math.hypot(1 - loop, loop)
}

function density(col, row, loop) {
  const x = (col + 0.5) / ROWS
  const y = (ROWS / 2 - row - 0.5) / ROWS
  const bulge = Math.exp(-(((x - 2.95) / 0.62) ** 2))
  const axis = y - 0.03 - (x - 2) * 0.075
  const clouds = drifting((t) => fbm((x + t) * 2.4 + 5, y * 4.2 + 9), loop)
  const wisps = drifting((t) => fbm((x + t) * 6 + 31, y * 9 + 2), loop)
  const lane = drifting((t) => fbm((x + t) * 3.1 + 17, y * 6 + 40), loop)

  const thickness = 0.09 + 0.13 * clouds + 0.05 * bulge
  const glow = Math.exp(-((axis / (thickness * 2.1)) ** 2))
  const spine = Math.exp(-((axis / (thickness * 0.75)) ** 2))
  const dust =
    Math.exp(-(((axis + 0.075) / 0.055) ** 2)) * smoothstep(0.42, 0.6, lane)
  return clamp(
    glow * (0.1 + 1.25 * clouds * wisps) +
      spine * (0.08 + 0.6 * wisps + 0.2 * bulge) -
      dust * 0.62,
    0,
    1
  )
}

async function renderWordmark() {
  const font = readFileSync(
    join(ROOT, "assets", "fonts", "Geist-SemiBold.ttf")
  ).toString("base64")
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    const alpha = await page.evaluate(
      async ({ font, width, height, mark }) => {
        const face = new FontFace("W", `url(data:font/ttf;base64,${font})`)
        document.fonts.add(await face.load())
        const canvas = new OffscreenCanvas(width, height)
        const context = canvas.getContext("2d")
        context.font = `${mark.size}px W`
        context.letterSpacing = `${-0.045 * mark.size}px`
        context.fillText(mark.text, mark.x, mark.baseline)
        const { data } = context.getImageData(0, 0, width, height)
        return Array.from({ length: width * height }, (_, i) => data[i * 4 + 3])
      },
      { font, width: WIDTH, height: HEIGHT, mark: WORDMARK }
    )
    return alpha.map((a) => a / 255)
  } finally {
    await browser.close()
  }
}

// Darkens the sky around the letters, by distance in cells.
function shadeAround(mask) {
  const inked = []
  for (let i = 0; i < mask.length; i++)
    if (mask[i] > 0.5) inked.push([(i % WIDTH) / CELL, i / WIDTH / CELL])
  const sample = inked.filter((_, i) => i % 5 === 0)
  return Float32Array.from({ length: COLS * ROWS }, (_, i) => {
    const x = (i % COLS) + 0.5
    const y = Math.floor(i / COLS) + 0.5
    let nearest = Infinity
    for (const [ix, iy] of sample)
      nearest = Math.min(nearest, Math.hypot(ix - x, iy - y))
    return smoothstep(0.8, 7, nearest)
  })
}

// Outlook on Windows ignores border-radius, so the corners are cut into the
// image itself. Pixels left transparent in the first frame are never painted.
const RADIUS = 16
function outsideCorner(x, y) {
  const dx = RADIUS - 0.5 - Math.min(x, WIDTH - 1 - x)
  const dy = RADIUS - 0.5 - Math.min(y, HEIGHT - 1 - y)
  return dx > 0 && dy > 0 && Math.hypot(dx, dy) > RADIUS
}

function renderFrame(loop, mask, shade) {
  const cells = new Uint8Array(COLS * ROWS)
  for (const { cell, tone, phase } of STARS) {
    const twinkle = Math.sin(loop * Math.PI * 4 + phase) > 0.7 ? 1 : 0
    if (shade[cell] > 0.5) cells[cell] = tone - twinkle
  }
  for (let i = 0; i < cells.length; i++) {
    const col = i % COLS
    const row = Math.floor(i / COLS)
    const value = density(col, row, loop) * mix(0.1, 1, shade[i])
    const tone = Math.floor(value * TOP + bayer8(col, row) * 0.98)
    cells[i] = Math.max(cells[i], clamp(tone, 0, TOP))
  }
  const pixels = new Uint8Array(WIDTH * HEIGHT)
  for (let i = 0; i < pixels.length; i++) {
    const x = i % WIDTH
    const y = Math.floor(i / WIDTH)
    const ink = Math.round(mask[i] * TEXT_STEPS)
    if (outsideCorner(x, y)) pixels[i] = TRANSPARENT
    else if (ink) pixels[i] = TOP + ink
    else pixels[i] = cells[Math.floor(y / CELL) * COLS + Math.floor(x / CELL)]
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
  const depth = Math.ceil(Math.log2(PALETTE.length + 1))
  const colors = Buffer.alloc(3 << depth)
  PALETTE.forEach((rgb, i) => colors.set(rgb, i * 3))
  const parts = [
    Buffer.from("GIF89a", "ascii"),
    Buffer.from([...u16(WIDTH), ...u16(HEIGHT), 0xf0 | (depth - 1), 0, 0]),
    colors,
    Buffer.from([0x21, 0xff, 11]),
    Buffer.from("NETSCAPE2.0", "ascii"),
    Buffer.from([3, 1, 0, 0, 0]),
  ]
  frames.forEach((pixels, i) => {
    const last = frames[i - 1]
    const delta = last
      ? pixels.map((c, at) => (c === last[at] ? TRANSPARENT : c))
      : pixels
    const [data] = [pixels, delta]
      .map((source) => lzw(source, depth))
      .sort((a, b) => a.length - b.length)
    parts.push(
      Buffer.from([0x21, 0xf9, 4, 0x05, ...u16(FRAME_CS), TRANSPARENT, 0]),
      Buffer.from([0x2c, 0, 0, 0, 0, ...u16(WIDTH), ...u16(HEIGHT), 0, depth]),
      subBlocks(data)
    )
  })
  return Buffer.concat([...parts, Buffer.from([0x3b])])
}

mkdirSync(OUT, { recursive: true })
const mask = await renderWordmark()
const shade = shadeAround(mask)
const frames = Array.from({ length: FRAMES }, (_, i) =>
  renderFrame(i / FRAMES, mask, shade)
)
const gif = encodeGif(frames)
writeFileSync(join(OUT, "galaxy.gif"), gif)
console.log(`galaxy.gif ${(gif.length / 1024).toFixed(0)} KB`)
