// Tone fields for the cover dither. Each one fills `ink` and `accent` with
// 0..1 tones per cell; the canvas turns them into dots with a Bayer matrix.
// Coordinates are in rows, so one unit is the cover's height on both axes,
// and `cqw(n)` converts the n cqw the markup uses into the same units.

export interface FieldInput {
  cols: number
  rows: number
  ink: Float32Array
  accent: Float32Array
  image?: (x: number, y: number) => number
  dark: boolean
}

export interface Field {
  image?: string
  paint: (input: FieldInput) => void
}

const hash = (x: number, y: number) => {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return h - Math.floor(h)
}

function noise(x: number, y: number) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const a = hash(ix, iy)
  const b = hash(ix + 1, iy)
  const c = hash(ix, iy + 1)
  const d = hash(ix + 1, iy + 1)
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy
}

function fbm(x: number, y: number) {
  let v = 0
  let a = 0.5
  for (let i = 0; i < 4; i++) {
    v += a * noise(x, y)
    x = x * 2.03 + 17
    y = y * 2.03 + 9
    a *= 0.5
  }
  return v
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

// A dithered glow, like the galaxy's core, kept out of the label band.
function glow(
  { cols, rows, ink }: FieldInput,
  cx: number,
  cy: number,
  spread = 5
) {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const d = Math.hypot(c / rows - cx, r / rows - cy)
      const i = r * cols + c
      ink[i] = Math.max(
        ink[i],
        Math.exp(-d * d * spread) * 0.26 * smoothstep(0.14, 0.32, r / rows)
      )
    }
  }
}

// A photo dithered into a square, with its contrast stretched so it uses
// the whole ramp. Light themes print it as ink, dark ones as light; `floor`
// keeps the lightest areas from dropping to nothing.
function photo(
  { cols, rows, ink, image, dark }: FieldInput,
  x0: number,
  y0: number,
  size: number,
  round: boolean,
  zoom = 1,
  floor = 0.06
) {
  if (!image) return
  const cells: { i: number; lum: number; edge: number }[] = []
  const r0 = Math.max(0, Math.floor(y0 * rows))
  const r1 = Math.min(rows, Math.ceil((y0 + size) * rows))
  const c0 = Math.max(0, Math.floor(x0 * rows))
  const c1 = Math.min(cols, Math.ceil((x0 + size) * rows))
  for (let r = r0; r < r1; r++) {
    for (let c = c0; c < c1; c++) {
      const u = (c / rows - x0) / size
      const v = (r / rows - y0) / size
      const d = Math.hypot(u - 0.5, v - 0.5) * 2
      if (round && d > 1) continue
      const lum = image(0.5 + (u - 0.5) / zoom, 0.5 + (v - 0.5) / zoom)
      if (lum < 0) continue
      cells.push({
        i: r * cols + c,
        lum,
        edge: round ? smoothstep(1, 0.94, d) : 1,
      })
    }
  }
  const sorted = cells.map((cell) => cell.lum).sort((a, b) => a - b)
  const lo = sorted[Math.floor(sorted.length * 0.03)] ?? 0
  const hi = sorted[Math.floor(sorted.length * 0.97)] ?? 1
  for (const { i, lum, edge } of cells) {
    const t = clamp01((lum - lo) / Math.max(0.05, hi - lo))
    ink[i] =
      (dark ? floor + (1 - floor) * t : floor + (0.9 - floor) * (1 - t)) * edge
  }
}

const jobflow: Field = {
  paint(input) {
    const { cols, rows, accent } = input
    const aspect = cols / rows
    const cqw = (n: number) => (n / 100) * aspect
    const from = cqw(42)
    const to = cqw(60)
    // The task row sits 9cqw above the bottom of the phone crop, which ends
    // at 90% of the cover's height.
    const target = 0.9 - cqw(9)
    glow(input, to, target)
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c / rows
        const y = r / rows
        const i = r * cols + c
        if (x < from || x > to) continue
        const t = (x - from) / (to - from)
        const ease = t * t * (3 - 2 * t)
        let tone = 0
        for (let k = 0; k < 5; k++) {
          const lane = 0.44 + k * 0.03
          const at = lane + (target - lane) * ease
          const width = 0.012 + 0.008 * (1 - t)
          tone = Math.max(tone, Math.exp(-(((y - at) / width) ** 2)))
        }
        accent[i] = tone * (0.35 + 0.65 * smoothstep(0, 0.25, t))
      }
    }
  },
}

const ceraghit: Field = {
  image: "/project/ceraghit/cover-medusa.webp",
  paint(input) {
    const aspect = input.cols / input.rows
    photo(input, 0.05 * aspect, 0.17, 0.76, true, 1.35)
  },
}

const lodesong: Field = {
  paint({ cols, rows, ink, accent }) {
    const aspect = cols / rows
    const left = 0.06 * aspect
    const right = 0.94 * aspect
    const split = 0.6 * aspect
    const mid = 0.34
    const height = 0.16
    for (let c = 0; c < cols; c++) {
      const x = c / rows
      if (x < left || x > right || c % 3 === 2) continue
      const bar = Math.floor(c / 3)
      const amp = Math.min(1, 0.18 + 1.3 * fbm(bar * 0.09, 3.7) ** 1.6)
      const fade =
        smoothstep(left, left + 0.04, x) * smoothstep(right, right - 0.04, x)
      const handover = Math.abs(x - split) < 0.012
      for (let r = 0; r < rows; r++) {
        if (Math.abs(r / rows - mid) > height * amp * fade) continue
        const i = r * cols + c
        if (handover) accent[i] = 1
        else ink[i] = x < split ? 0.95 : 0.6
      }
    }
  },
}

// Ritorno's landing opens on a dithered blue sky with pixel clouds. Here
// it is a strip of that sky along the top, clear of the label and toggles.
const ritorno: Field = {
  paint({ cols, rows, accent }) {
    const aspect = cols / rows
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c / rows / aspect
        const y = r / rows
        const cloud = smoothstep(0.5, 0.6, fbm((c / rows) * 2.2 + 4, y * 4.4))
        const sky =
          smoothstep(0.66, 0.8, x) *
          smoothstep(1, 0.92, x) *
          smoothstep(0, 0.08, y) *
          smoothstep(0.34, 0.2, y)
        accent[r * cols + c] = sky * (1 - cloud) * 0.6
      }
    }
  },
}

// The gate guesswork puts each suggestion through: the top score for "gst"
// from the live model (0.96, as cited on the case study's gate demo) against
// the 0.9 line where a strong pick shows on its own.
const guesswork: Field = {
  paint({ cols, rows, ink, accent }) {
    const aspect = cols / rows
    const left = 0.06 * aspect
    const width = 0.88 * aspect
    const top = 0.76
    const r1 = Math.min(rows, Math.ceil((top + 0.05) * rows))
    const c1 = Math.min(cols, Math.ceil((left + width) * rows))
    const fill = left + width * 0.96
    const strong = Math.round((left + width * 0.9) * rows)
    for (let r = Math.floor(top * rows); r < r1; r++) {
      for (let c = Math.floor(left * rows); c < c1; c++) {
        const i = r * cols + c
        if (c / rows < fill) accent[i] = 0.85
        else ink[i] = 0.3
      }
    }
    for (let r = Math.floor((top - 0.03) * rows); r < r1 + 2 && r < rows; r++) {
      ink[r * cols + strong] = 1
      accent[r * cols + strong] = 0
    }
  },
}

const dukkani: Field = {
  image: "/project/dukkani/cover-plant-pot.webp",
  paint(input) {
    const { cols, rows, accent } = input
    const aspect = cols / rows
    const cqw = (n: number) => (n / 100) * aspect
    photo(input, cqw(6), 0.2, cqw(22), false, 1, 0.24)
    glow(input, cqw(70), 0.62, 9)
    // The order travelling from the Place order button to the merchant's
    // Telegram, as a dotted curve.
    const [ax, ay] = [cqw(23.5), 0.845]
    const [bx, by] = [cqw(44), 0.52]
    for (let s = 0; s <= 400; s++) {
      const t = s / 400
      const x = (1 - t) ** 2 * ax + 2 * (1 - t) * t * (bx - cqw(4)) + t * t * bx
      const y = (1 - t) ** 2 * ay + 2 * (1 - t) * t * ay + t * t * by
      const c = Math.round(x * rows)
      const r = Math.round(y * rows)
      if (c >= 0 && c < cols && r >= 0 && r < rows) accent[r * cols + c] = 0.55
    }
  },
}

export const FIELDS = {
  jobflow,
  ceraghit,
  lodesong,
  ritorno,
  guesswork,
  dukkani,
} satisfies Record<string, Field>

export type FieldName = keyof typeof FIELDS
