// The footer scene as a tone map, drawn on a 2D canvas at one texel per
// dither cell. Red is light, green is depth (0 is open sky, nearer things
// are higher), blue is heat. The shader turns it into dots. Everything is a
// pure function of time, so any moment can be drawn again exactly.

type Vec = { x: number; y: number }
type V3 = [number, number, number]

const TAU = Math.PI * 2

const DEPTH = {
  far: 0.045,
  earth: 0.04,
  tower: 0.38,
  bowl: 0.41,
  shell: 0.47,
  feed: 0.52,
  tree: 0.54,
  leaf: 0.9,
}

type Layout = {
  /** Stage size in scene units; the stage is centred and scaled to fit. */
  width: number
  height: number
  /** Top of the earth's curve, and its radius. */
  horizon: number
  radius: number
  tree: number
  treeScale: number
  man: number
  manScale: number
  dish: number
  dishScale: number
  /** The far galaxy the dish points at: centre and radius, in stage units. */
  galaxy: [number, number, number]
}

const WIDE: Layout = {
  width: 360,
  height: 226,
  horizon: 166,
  radius: 900,
  tree: -14,
  treeScale: 1,
  man: 104,
  manScale: 1.9,
  dish: 286,
  dishScale: 1.3,
  galaxy: [344, 22, 24],
}

const NARROW: Layout = {
  width: 214,
  height: 172,
  horizon: 138,
  radius: 320,
  tree: 22,
  treeScale: 0.48,
  man: 100,
  manScale: 1.35,
  dish: 176,
  dishScale: 0.8,
  galaxy: [212, 30, 14],
}

function fract(v: number) {
  return v - Math.floor(v)
}

function rand(i: number, seed: number) {
  return fract(Math.sin(i * 127.1 + seed * 311.7) * 43758.5453)
}

function smooth(t: number) {
  const c = Math.min(1, Math.max(0, t))
  return c * c * (3 - 2 * c)
}

function tone(light: number, depth: number, heat = 0) {
  const l = Math.round(Math.min(1, Math.max(0, light)) * 255)
  const d = Math.round(depth * 255)
  const h = Math.round(Math.min(1, Math.max(0, heat)) * 255)
  return `rgb(${l},${d},${h})`
}

/** Wind strength 0..1 at time t: a slow swell with gusts on top. */
export function wind(t: number) {
  const swell = 0.5 + 0.5 * Math.sin(t * 0.21)
  const gust = Math.max(0, Math.sin(t * 0.53 + 1.3)) ** 3
  return 0.25 + 0.45 * swell + 0.5 * gust
}

/**
 * The smoking loop. He lies looking up with the cigarette down in the grass,
 * brings it up for a drag, puts it back down, then breathes the smoke out.
 */
export const LOOP = 20
function smokeCycle(t: number) {
  const c = ((t % LOOP) + LOOP) % LOOP
  const lift = smooth((c - 5) / 1.5) * (1 - smooth((c - 9.4) / 1.6))
  const drag = smooth((c - 6.7) / 0.5) * (1 - smooth((c - 8.6) / 0.5))
  const exhale = c > 9.4 && c < 15.4 ? (c - 9.4) / 6 : -1
  return { c, lift, drag, exhale }
}

function twoBone(
  a: Vec,
  target: Vec,
  l1: number,
  l2: number,
  bendSign: number
): Vec {
  const dx = target.x - a.x
  const dy = target.y - a.y
  const d = Math.min(
    l1 + l2 - 0.01,
    Math.max(Math.abs(l1 - l2) + 0.01, Math.hypot(dx, dy))
  )
  const base = Math.atan2(dy, dx)
  const cos = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)
  const ang = base + bendSign * Math.acos(Math.min(1, Math.max(-1, cos)))
  return { x: a.x + Math.cos(ang) * l1, y: a.y + Math.sin(ang) * l1 }
}

type Cluster = { x: number; y: number; r: number; phase: number; depth: number }
type Leaf = {
  cx: number
  cy: number
  r: number
  light: number
  phase: number
  depth: number
}

export class NightSkyScene {
  readonly cols: number
  readonly rows: number
  private k: number
  private ox: number
  private units: number
  private layout: Layout
  private clusters: Cluster[] = []
  private leaves: Leaf[] = []
  private stars: { x: number; y: number; m: number; phase: number }[] = []

  constructor(cols: number, rows: number) {
    this.cols = cols
    this.rows = rows
    this.layout = cols < 320 ? NARROW : WIDE
    this.k = Math.min(rows / this.layout.height, cols / this.layout.width)
    this.units = cols / this.k
    this.ox = (this.units - this.layout.width) / 2
    this.seedTree()
    this.seedStars()
  }

  private seedTree() {
    const blobs = [
      [0, -98, 18],
      [-17, -86, 15],
      [17, -88, 16],
      [-28, -68, 12],
      [29, -70, 13],
      [-9, -72, 14],
      [11, -112, 11],
      [-12, -110, 10],
      [6, -62, 10],
    ]
    blobs.forEach(([x, y, r], i) => {
      this.clusters.push({
        x,
        y,
        r,
        phase: i * 1.7,
        depth: DEPTH.tree + (i % 3) * 0.03,
      })
    })
    let n = 0
    for (const c of this.clusters) {
      const count = Math.round(c.r * 2.4)
      for (let j = 0; j < count; j++, n++) {
        const a = rand(n, 1) * TAU
        const rr = Math.sqrt(rand(n, 2)) * c.r
        const lx = Math.cos(a) * rr
        const ly = Math.sin(a) * rr
        // Leaves facing up and right catch the light; the rest stay dark.
        const facing = (lx * 0.55 - ly * 0.85) / c.r
        this.leaves.push({
          cx: c.x + lx,
          cy: c.y + ly,
          r: 1.5 + rand(n, 3) * 1.3,
          light: Math.max(0, facing) ** 1.5 * 0.5,
          phase: rand(n, 5) * TAU,
          depth: c.depth,
        })
      }
    }
  }

  private seedStars() {
    const count = Math.round(this.units * 0.1)
    for (let i = 0; i < count; i++) {
      this.stars.push({
        x: rand(i, 21) * this.units - this.ox,
        y: rand(i, 22) * (this.layout.horizon - 20),
        m: 0.4 + rand(i, 23) * 0.6,
        phase: rand(i, 24) * TAU,
      })
    }
  }

  /** The far galaxy in canvas cells: centre x, centre y (top down), radius. */
  galaxyCells(): [number, number, number] {
    const [x, y, r] = this.layout.galaxy
    return [(x + this.ox) * this.k, y * this.k, r * this.k]
  }

  /** Height of the earth's surface at x, in stage units. */
  private groundY(x: number) {
    const { width, horizon, radius } = this.layout
    const d = Math.min(radius - 1, Math.abs(x - width / 2))
    return horizon + radius - Math.sqrt(radius * radius - d * d)
  }

  /**
   * Draw one frame. `rise` is 0 when the footer first peeks in and 1 at the
   * bottom of the page; the earth comes up with it, the sky stays put.
   */
  draw(
    ctx: CanvasRenderingContext2D,
    t: number,
    rise: number,
    opts: { note: boolean }
  ) {
    const { k } = this
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.globalCompositeOperation = "source-over"
    ctx.fillStyle = "#000"
    ctx.fillRect(0, 0, this.cols, this.rows)

    ctx.setTransform(k, 0, 0, k, this.ox * k, 0)
    this.drawStars(ctx, t)

    // Whole cells only, so the dither pattern on the ground doesn't swim.
    const sink = Math.round((1 - smooth(rise)) * 64 * k) / k
    ctx.setTransform(k, 0, 0, k, this.ox * k, sink * k)
    this.drawAirglow(ctx)
    this.drawEarth(ctx, t)
    this.drawDish(ctx, t)
    this.drawTree(ctx, t)
    this.drawGrass(ctx, t)
    this.drawMan(ctx, t, opts.note)
    this.drawLooseLeaves(ctx, t)
  }

  private drawStars(ctx: CanvasRenderingContext2D, t: number) {
    const px = 1 / this.k
    for (const s of this.stars) {
      const tw = 0.55 + 0.45 * Math.sin(t * (0.7 + s.m) + s.phase)
      ctx.fillStyle = tone(s.m * tw, 0)
      ctx.fillRect(s.x, s.y, px, px)
    }
  }

  private drawAirglow(ctx: CanvasRenderingContext2D) {
    const { width, horizon, radius } = this.layout
    const cx = width / 2
    const cy = horizon + radius
    // The thin bright layer of air along the limb, fading up into the sky.
    // Above it, the night sky itself brightens toward the horizon.
    const sky = ctx.createRadialGradient(cx, cy, radius, cx, cy, radius + 120)
    sky.addColorStop(0, tone(0.16, 0))
    sky.addColorStop(0.5, tone(0.06, 0))
    sky.addColorStop(1, tone(0, 0))
    ctx.fillStyle = sky
    ctx.beginPath()
    ctx.arc(cx, cy, radius + 120, 0, TAU)
    ctx.fill()
    ctx.globalCompositeOperation = "lighter"
    const glow = ctx.createRadialGradient(cx, cy, radius, cx, cy, radius + 34)
    glow.addColorStop(0, tone(0.62, 0))
    glow.addColorStop(0.06, tone(0.44, 0))
    glow.addColorStop(0.3, tone(0.2, 0))
    glow.addColorStop(0.65, tone(0.06, 0))
    glow.addColorStop(1, tone(0, 0))
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(cx, cy, radius + 34, 0, TAU)
    ctx.fill()
    ctx.globalCompositeOperation = "source-over"
  }

  private drawEarth(ctx: CanvasRenderingContext2D, t: number) {
    const { width, horizon, radius } = this.layout
    const cx = width / 2
    const cy = horizon + radius
    // Starlit ground: brightest at the crest, falling away into the dark.
    const ground = ctx.createRadialGradient(cx, cy, radius - 30, cx, cy, radius)
    ground.addColorStop(0, tone(0.07, DEPTH.earth))
    ground.addColorStop(0.7, tone(0.1, DEPTH.earth))
    ground.addColorStop(1, tone(0.18, DEPTH.earth))
    ctx.fillStyle = ground
    ctx.beginPath()
    ctx.arc(cx, cy, radius, 0, TAU)
    ctx.fill()

    // A far array of small dishes along the limb, all pointing the same way.
    const left = -this.ox
    const right = this.units - this.ox
    const spots = [0.05, 0.1, 0.16, 0.84, 0.9, 0.95].map(
      (f) => left + f * (right - left)
    )
    spots.forEach((x, i) => {
      if (
        Math.abs(x - this.layout.man) < 60 ||
        Math.abs(x - this.layout.dish) < 50
      )
        return
      this.smallDish(ctx, x, this.groundY(x) + 0.4, 2.4 + (i % 3) * 0.4, t)
    })
  }

  private smallDish(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    s: number,
    t: number
  ) {
    ctx.fillStyle = tone(0.05, DEPTH.far)
    ctx.beginPath()
    ctx.moveTo(x - s * 0.5, y)
    ctx.lineTo(x - s * 0.15, y - s * 1.7)
    ctx.lineTo(x + s * 0.15, y - s * 1.7)
    ctx.lineTo(x + s * 0.5, y)
    ctx.fill()
    ctx.save()
    ctx.translate(x, y - s * 2.2)
    ctx.rotate(-0.55 + 0.04 * Math.sin(t * 0.06 + 1))
    ctx.beginPath()
    ctx.ellipse(0, 0, s * 1.5, s * 0.6, 0, 0, TAU)
    ctx.fill()
    ctx.restore()
  }

  private drawDish(ctx: CanvasRenderingContext2D, t: number) {
    const s = this.layout.dishScale
    const bx = this.layout.dish
    const ground = this.groundY(bx) + 1
    const top = ground - 60 * s
    const by = top - 4 * s

    // Pedestal: a concrete plinth and a tapering lattice tower.
    ctx.fillStyle = tone(0.05, DEPTH.tower)
    ctx.beginPath()
    ctx.moveTo(bx - 21 * s, ground + 2)
    ctx.lineTo(bx - 17 * s, ground - 7 * s)
    ctx.lineTo(bx + 17 * s, ground - 7 * s)
    ctx.lineTo(bx + 21 * s, ground + 2)
    ctx.fill()
    // An open lattice tower, so the sky shows through it.
    const foot = ground - 7 * s
    const legs = (y: number) => 14 * s - 9 * s * ((foot - y) / (foot - top))
    ctx.strokeStyle = tone(0.08, DEPTH.tower)
    ctx.lineCap = "round"
    // Never thinner than a cell, or the line breaks up into dots.
    const cell = 1 / this.k
    ctx.lineWidth = Math.max(2.2 * s, 1.6 * cell)
    ctx.beginPath()
    ctx.moveTo(bx - legs(foot), foot)
    ctx.lineTo(bx - legs(top), top)
    ctx.lineTo(bx + legs(top), top)
    ctx.lineTo(bx + legs(foot), foot)
    ctx.stroke()
    ctx.lineWidth = Math.max(0.9, 1.1 * cell)
    ctx.beginPath()
    const bays = 5
    for (let i = 0; i < bays; i++) {
      const y0 = foot - ((foot - top) * i) / bays
      const y1 = foot - ((foot - top) * (i + 1)) / bays
      ctx.moveTo(bx - legs(y0), y0)
      ctx.lineTo(bx + legs(y1), y1)
      ctx.moveTo(bx + legs(y0), y0)
      ctx.lineTo(bx - legs(y1), y1)
      ctx.moveTo(bx - legs(y1), y1)
      ctx.lineTo(bx + legs(y1), y1)
    }
    ctx.stroke()

    // The bowl, a real paraboloid in 3D, tracking slowly.
    // Aimed at the far galaxy, with the small slow corrections of tracking.
    const [gx, gy] = this.layout.galaxy
    const aim =
      Math.atan2(-(gy - (by - 20 * s)), gx - bx) + 0.05 * Math.sin(t * 0.21)
    const toward = 0.42 + 0.03 * Math.sin(t * 0.13)
    const flat = Math.sqrt(1 - toward * toward)
    const a: V3 = [Math.cos(aim) * flat, Math.sin(aim) * flat, toward]
    const u = norm(cross(a, [0, 0, 1]))
    const w = cross(a, u)
    const R = 56 * s
    const f = 44 * s
    const V: V3 = [a[0] * 7 * s, a[1] * 7 * s, a[2] * 7 * s]
    const point = (rho: number, phi: number): V3 => {
      const d = (rho * rho) / (4 * f)
      const c = Math.cos(phi)
      const sn = Math.sin(phi)
      return [
        V[0] + a[0] * d + rho * (c * u[0] + sn * w[0]),
        V[1] + a[1] * d + rho * (c * u[1] + sn * w[1]),
        V[2] + a[2] * d + rho * (c * u[2] + sn * w[2]),
      ]
    }
    const sx = (p: V3) => bx + p[0]
    const sy = (p: V3) => by - p[1]

    // Yoke arms from the tower head up to the back of the bowl.
    ctx.strokeStyle = tone(0.06, DEPTH.tower)
    ctx.lineWidth = 3.2 * s
    ctx.lineCap = "round"
    ctx.beginPath()
    ctx.moveTo(bx - 5 * s, top)
    ctx.lineTo(sx(V) - 2 * s, sy(V) + 3 * s)
    ctx.moveTo(bx + 5 * s, top)
    ctx.lineTo(sx(V) + 2 * s, sy(V) + 3 * s)
    ctx.stroke()

    const sky: V3 = norm([0.3, 1, 0.25])
    const RINGS = 9
    const SEGS = 44
    const quads: { z: number; pts: V3[]; light: number; depth: number }[] = []
    for (let i = 0; i < RINGS; i++) {
      const r0 = (R * i) / RINGS
      const r1 = (R * (i + 1)) / RINGS
      for (let j = 0; j < SEGS; j++) {
        const p0 = (TAU * j) / SEGS
        const p1 = (TAU * (j + 1)) / SEGS
        const pts = [point(r0, p0), point(r1, p0), point(r1, p1), point(r0, p1)]
        const pm = (p0 + p1) / 2
        const radial: V3 = [
          Math.cos(pm) * u[0] + Math.sin(pm) * w[0],
          Math.cos(pm) * u[1] + Math.sin(pm) * w[1],
          Math.cos(pm) * u[2] + Math.sin(pm) * w[2],
        ]
        const slope = (r0 + r1) / 2 / (2 * f)
        const inner = norm([
          a[0] - radial[0] * slope,
          a[1] - radial[1] * slope,
          a[2] - radial[2] * slope,
        ])
        const z = (pts[0][2] + pts[1][2] + pts[2][2] + pts[3][2]) / 4
        if (inner[2] > 0) {
          // Lit from the sky above: the lower inside of the bowl faces up
          // and catches it, the wall under the far rim stays in shadow.
          const ring = (i + 0.5) / RINGS
          const rib = j % 11 === 0 ? 0.75 : 1
          const lambert = Math.max(0, dot(inner, sky))
          const light = (0.06 + 0.7 * lambert ** 2 * (0.4 + 0.6 * ring)) * rib
          quads.push({ z, pts, light, depth: DEPTH.bowl })
        } else {
          quads.push({
            z,
            pts,
            light: 0.04 + 0.12 * Math.max(0, -dot(inner, sky)),
            depth: DEPTH.shell,
          })
        }
      }
    }
    quads.sort((p, q) => p.z - q.z)
    // A wide stroke in each quad's own tone closes the anti-aliased seams,
    // which would otherwise read as edges and light up as a mesh.
    ctx.lineWidth = 1.2
    ctx.lineJoin = "round"
    for (const q of quads) {
      ctx.fillStyle = tone(q.light, q.depth)
      ctx.strokeStyle = ctx.fillStyle
      ctx.beginPath()
      ctx.moveTo(sx(q.pts[0]), sy(q.pts[0]))
      for (let n = 1; n < 4; n++) ctx.lineTo(sx(q.pts[n]), sy(q.pts[n]))
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }

    // The rim catches the sky all the way round.
    ctx.strokeStyle = tone(0.7, DEPTH.bowl)
    ctx.lineWidth = 1.2
    ctx.beginPath()
    for (let j = 0; j <= 72; j++) {
      const p = point(R, (TAU * j) / 72)
      if (j === 0) ctx.moveTo(sx(p), sy(p))
      else ctx.lineTo(sx(p), sy(p))
    }
    ctx.stroke()

    // Feed horn on three struts at the focus.
    const F: V3 = [V[0] + a[0] * f, V[1] + a[1] * f, V[2] + a[2] * f]
    ctx.strokeStyle = tone(0.18, DEPTH.feed)
    ctx.lineWidth = Math.max(1.4 * s, 1.2 * cell)
    ctx.beginPath()
    for (let j = 0; j < 3; j++) {
      const p = point(R * 0.96, TAU * (j / 3) + 0.5)
      ctx.moveTo(sx(p), sy(p))
      ctx.lineTo(sx(F), sy(F))
    }
    ctx.stroke()
    ctx.fillStyle = tone(0.3, DEPTH.feed)
    ctx.save()
    ctx.translate(sx(F), sy(F))
    ctx.rotate(Math.atan2(-a[1], a[0]))
    ctx.fillRect(-3 * s, -3.2 * s, 8 * s, 6.4 * s)
    ctx.restore()
  }

  private drawTree(ctx: CanvasRenderingContext2D, t: number) {
    const ts = this.layout.treeScale
    ctx.save()
    ctx.translate(this.layout.tree, this.groundY(this.layout.tree) + 2)
    ctx.scale(ts, ts)
    const gust = wind(t)
    const sway = (h: number) =>
      (gust * 5 + Math.sin(t * 1.3) * 0.9) * (h / 100) ** 1.6

    ctx.fillStyle = tone(0.03, DEPTH.tree)
    ctx.strokeStyle = tone(0.03, DEPTH.tree)
    ctx.lineCap = "round"
    // Trunk with a flared root, then limbs into the crown.
    ctx.beginPath()
    ctx.moveTo(-10, 1)
    ctx.quadraticCurveTo(-4.5, -3, -4, -18)
    ctx.quadraticCurveTo(-3, -40, -1.4 + sway(58), -58)
    ctx.lineTo(2 + sway(58), -58)
    ctx.quadraticCurveTo(4, -40, 5, -18)
    ctx.quadraticCurveTo(5.5, -3, 11, 1)
    ctx.fill()
    const branches: [number, number, number, number, number][] = [
      [0, -50, -20, -80, 3],
      [1, -48, 19, -82, 3],
      [0, -56, 3, -102, 2.6],
      [-8, -66, -28, -64, 2],
      [9, -66, 30, -66, 2],
      [-12, -70, -12, -104, 1.8],
    ]
    for (const [x0, y0, x1, y1, wdt] of branches) {
      ctx.lineWidth = wdt
      ctx.beginPath()
      ctx.moveTo(x0 + sway(-y0), y0)
      ctx.lineTo(x1 + sway(-y1), y1)
      ctx.stroke()
    }

    // Canopy clumps, each with its own flutter on top of the sway.
    for (const c of this.clusters) {
      const dx = sway(-c.y) + Math.sin(t * 2.1 + c.phase) * 1.4 * gust
      const dy = Math.cos(t * 1.7 + c.phase) * 0.4 * gust
      ctx.fillStyle = tone(0.04, c.depth)
      ctx.beginPath()
      for (let a = 0; a < 16; a++) {
        const ang = (a / 16) * TAU
        const rr = c.r * (0.84 + 0.16 * Math.sin(ang * 5 + c.phase))
        const x = c.x + dx + Math.cos(ang) * rr
        const y = c.y + dy + Math.sin(ang) * rr
        if (a === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.fill()
    }
    for (const l of this.leaves) {
      const flutter = Math.sin(t * 3.1 + l.phase) * gust
      const dx = sway(-l.cy) + flutter * 1.6
      const dy = Math.cos(t * 2.3 + l.phase) * 0.4 * gust
      ctx.fillStyle = tone(l.light * (0.8 + 0.2 * flutter), l.depth)
      ctx.beginPath()
      ctx.ellipse(
        l.cx + dx,
        l.cy + dy,
        l.r,
        l.r * 0.6,
        l.phase + flutter * 0.7,
        0,
        TAU
      )
      ctx.fill()
    }
    ctx.restore()
  }

  private drawGrass(ctx: CanvasRenderingContext2D, t: number) {
    // Blades along the crest, bent by the same wind as the tree, a beat later
    // the further right they grow.
    const x0 = -this.ox - 4
    const x1 = this.units - this.ox + 4
    ctx.strokeStyle = tone(0.06, DEPTH.earth)
    ctx.lineWidth = 0.75
    ctx.lineCap = "round"
    ctx.beginPath()
    for (let x = x0, i = 0; x <= x1; x += 1.25, i++) {
      const h = 1.4 + rand(i, 31) * 3.6
      const g = wind(t - (x - x0) * 0.006)
      const bend = (g * 1.9 + Math.sin(t * 2.4 + i) * 0.35) * (h / 4)
      const y = this.groundY(x) + 0.6
      ctx.moveTo(x, y)
      ctx.quadraticCurveTo(x + bend * 0.3, y - h * 0.6, x + bend, y - h)
    }
    ctx.stroke()
  }

  private drawMan(ctx: CanvasRenderingContext2D, t: number, note: boolean) {
    const m = this.layout.man
    const g = this.groundY(m) + 0.5
    const sc = this.layout.manScale
    const slope = Math.atan2(this.groundY(m + 20) - this.groundY(m - 20), 40)
    ctx.save()
    ctx.translate(m, g)
    ctx.rotate(slope)
    ctx.scale(sc, sc)

    const { lift, drag, exhale } = smokeCycle(t)
    const breathe = Math.sin(t * 1.1) * 0.35
    // A small nod to the music while the hand is down.
    const nod = Math.max(0, Math.sin(t * 2.6)) ** 6 * (1 - lift) * 0.5
    const D = {
      farArm: 0.6,
      farLeg: 0.64,
      torso: 0.69,
      head: 0.74,
      nearLeg: 0.78,
      nearArm: 0.83,
      lit: 0.87,
    }
    // Moonlight from the upper right: every part is a gradient from lit top
    // planes to a dark underside, which the dither turns into shading.
    const part = (d: number, top = 0.5, bottom = 0.03) => {
      top *= 0.4
      const grad = ctx.createLinearGradient(6, -30, -4, 1)
      grad.addColorStop(0, tone(top, d))
      grad.addColorStop(0.55, tone(top * 0.45, d))
      grad.addColorStop(1, tone(bottom, d))
      return grad
    }
    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    const limb = (
      pts: Vec[],
      width: number,
      style: string | CanvasGradient
    ) => {
      ctx.strokeStyle = style
      ctx.lineWidth = width
      ctx.beginPath()
      ctx.moveTo(pts[0].x, pts[0].y)
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y)
      ctx.stroke()
    }
    const blob = (
      x: number,
      y: number,
      rx: number,
      ry: number,
      rot: number,
      style: string | CanvasGradient
    ) => {
      ctx.fillStyle = style
      ctx.beginPath()
      ctx.ellipse(x, y, rx, ry, rot, 0, TAU)
      ctx.fill()
    }
    const poly = (pts: Vec[], style: string | CanvasGradient) => {
      ctx.fillStyle = style
      ctx.beginPath()
      ctx.moveTo(pts[0].x, pts[0].y)
      for (const p of pts.slice(1)) ctx.lineTo(p.x, p.y)
      ctx.closePath()
      ctx.fill()
    }

    // Contact shadow: no light at all on the grass under him.
    blob(-2, 1.8, 50, 2.6, 0, tone(0, DEPTH.earth))

    const head = { x: -38.5, y: -10.5 - nod * 0.6 }
    const f = (dx: number, dy: number) => ({ x: head.x + dx, y: head.y + dy })

    // Far arm folded behind his head, the elbow just showing past it.
    limb(
      [
        { x: -27, y: -11 },
        { x: -47.5, y: -12.5 },
        { x: -41, y: -5 },
      ],
      4.2,
      part(D.farArm, 0.34)
    )

    // Far leg stretched out, toes up.
    limb(
      [
        { x: 0, y: -4.5 },
        { x: 22, y: -4 },
        { x: 43, y: -3.2 },
      ],
      6.6,
      part(D.farLeg, 0.3)
    )
    poly(
      [
        { x: 42.5, y: -0.6 },
        { x: 42.6, y: -6 },
        { x: 44.5, y: -11.4 },
        { x: 47.4, y: -10.6 },
        { x: 48.2, y: -5 },
        { x: 47.6, y: -0.6 },
      ],
      part(D.farLeg, 0.36)
    )

    // Torso flat on the grass, chest rising with each breath; a hoodie.
    poly(
      [
        { x: 4, y: 0.5 },
        { x: 3, y: -8.5 },
        { x: -6, y: -10.5 - breathe * 0.5 },
        { x: -16, y: -12.5 - breathe },
        { x: -25, y: -12 - breathe },
        { x: -31, y: -9.5 },
        { x: -32, y: -3 },
        { x: -27, y: 0.5 },
      ],
      part(D.torso)
    )

    // Head on his hands, face to the sky: back of the head, then forehead,
    // one nose, lips, and a short beard down to the neck.
    blob(head.x - 0.8, head.y + 0.4, 6, 5.6, 0, part(D.head, 0.34))
    poly(
      [
        f(-5.2, -2.2),
        f(-2.6, -5.4),
        f(0.6, -6.4),
        f(2.0, -6.6),
        f(3.6, -8.4),
        f(4.6, -6.9),
        f(5.4, -6.5),
        f(6.0, -6.0),
        f(7.4, -4.6),
        f(7.8, -2.2),
        f(6.6, 1.2),
        f(3.0, 4.2),
        f(-1.0, 3.4),
      ],
      part(D.head, 0.62)
    )
    // Hair at the back of the head, darker than the face.
    blob(head.x - 3.2, head.y + 0.8, 3.6, 4.6, 0.2, part(D.head, 0.12, 0.02))

    // Near leg: knee up, foot flat on the grass.
    limb(
      [
        { x: 0, y: -5 },
        { x: 14, y: -21 },
      ],
      8,
      part(D.nearLeg, 0.6)
    )
    limb(
      [
        { x: 14, y: -21 },
        { x: 25, y: -2.5 },
      ],
      6.2,
      part(D.nearLeg, 0.5)
    )
    poly(
      [
        { x: 22, y: 0.6 },
        { x: 22.4, y: -3.8 },
        { x: 27, y: -5 },
        { x: 32.4, y: -2 },
        { x: 32.4, y: 0.6 },
      ],
      part(D.nearLeg, 0.42)
    )

    // Smoking arm: down by his side with the cigarette in the grass, up to
    // the lips for a drag, and back down.
    const mouth = f(5.4, -6.2)
    const e = smooth(lift)
    const dirAt = (a: number) => ({ x: Math.cos(a), y: Math.sin(a) })
    const angle = -0.42 - 0.2 * e
    const dir = dirAt(angle)
    const restHand = { x: -5, y: -1.6 }
    const mouthHand = { x: mouth.x + dir.x * 2, y: mouth.y + dir.y * 2 }
    const hand = {
      x: restHand.x + (mouthHand.x - restHand.x) * e,
      y:
        restHand.y + (mouthHand.y - restHand.y) * e - Math.sin(e * Math.PI) * 7,
    }
    const shoulder = { x: -25, y: -9.5 - breathe }
    const elbow = twoBone(shoulder, hand, 12.5, 13.5, 1)
    elbow.y = Math.min(elbow.y, -1.4)
    limb([shoulder, elbow, hand], 4.6, part(D.nearArm, 0.64))
    blob(hand.x, hand.y, 2.2, 1.9, 0, part(D.nearArm, 0.6))

    const filter = {
      x: hand.x - dir.x * 1.6 * e + dir.x * 0.4 * (1 - e),
      y: hand.y - dir.y * 1.6 * e + dir.y * 0.4 * (1 - e),
    }
    const tip = { x: filter.x + dir.x * 5.4, y: filter.y + dir.y * 5.4 }
    limb([filter, tip], 1.4, tone(1, D.lit))

    // Wired earphones: a bud in the ear, the cable down his neck to the
    // hoodie pocket.
    const ear = f(-0.8, 0.4)
    ctx.strokeStyle = tone(0.55, D.lit)
    ctx.lineWidth = Math.max(0.6, 1 / (this.k * sc))
    ctx.beginPath()
    ctx.moveTo(ear.x, ear.y)
    ctx.quadraticCurveTo(f(2, 5).x, f(2, 5).y, -29, -7)
    ctx.quadraticCurveTo(-21, -9.5, -11, -7)
    ctx.stroke()
    blob(ear.x, ear.y, 1.4, 1.4, 0, tone(1, D.lit))

    // The ember: the only warm thing in the picture. It glows a little all
    // the time and flares on the drag. Green 255 marks it for the shader.
    const ember = 0.55 + 0.45 * drag + 0.12 * Math.sin(t * 1.7)
    const cell = 1 / (this.k * sc)
    ctx.globalCompositeOperation = "lighter"
    const glowR = 2.2 + 2.2 * drag
    const glow = ctx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, glowR)
    glow.addColorStop(
      0,
      `rgb(${Math.round(110 * ember)},0,${Math.round(90 * ember)})`
    )
    glow.addColorStop(1, "rgb(0,0,0)")
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(tip.x, tip.y, glowR, 0, TAU)
    ctx.fill()
    ctx.globalCompositeOperation = "source-over"
    ctx.fillStyle = `rgb(${Math.round(255 * Math.min(1, ember))},255,0)`
    const r = cell * (1 + drag * 0.6)
    ctx.fillRect(tip.x - r, tip.y - r, 2 * r, 2 * r)
    ctx.globalCompositeOperation = "lighter"

    this.drawSmoke(ctx, t, tip, mouth, exhale)
    if (note) this.drawNote(ctx, t, ear)
    ctx.globalCompositeOperation = "source-over"
    ctx.restore()
  }

  private drawSmoke(
    ctx: CanvasRenderingContext2D,
    t: number,
    tip: Vec,
    mouth: Vec,
    exhale: number
  ) {
    // A thin ribbon off the ember, always, curling as it rises.
    const WISP = 34
    for (let i = 0; i < WISP; i++) {
      const age = (((t * 0.32 + i / WISP) % 1) + 1) % 1
      const life = age * 4
      const g = wind(t - life)
      const curl = Math.sin(life * 1.9 - t * 0.8) * life * 1.4
      const x = tip.x + life * (1.5 + 3.5 * g) * life * 0.6 + curl
      const y = tip.y - life * 7
      const r = 0.9 + life * 1.1
      const a = (1 - age) ** 1.4 * Math.min(1, age * 10) * 0.6
      puff(ctx, x, y, r, a)
    }
    // The exhale: a slower, fuller cloud from the mouth that leans with the wind.
    if (exhale >= 0) {
      const PUFFS = 26
      for (let i = 0; i < PUFFS; i++) {
        const born = (i / PUFFS) * 0.35
        if (exhale < born) continue
        const life = (exhale - born) * 6
        const g = wind(t - life)
        const curl = Math.sin(i * 1.7 + life * 1.3) * life * 0.9
        const x = mouth.x + 2 + life * (3 + 4 * g) + curl * 1.6
        const y = mouth.y - 2 - life * 5.5 + Math.sin(i * 2.3) * life * 1.4
        const r = 1 + life * 1.2
        const a = (1 - exhale) ** 1.5 * Math.min(1, (exhale - born) * 12) * 0.2
        puff(ctx, x, y, r, a)
      }
    }
  }

  private drawNote(ctx: CanvasRenderingContext2D, t: number, ear: Vec) {
    const c = (t % 4) / 4
    const x = ear.x - 6 - c * 6 + Math.sin(c * 6) * 1.5
    const y = ear.y - 10 - c * 14
    const a = Math.sin(c * Math.PI)
    ctx.fillStyle = `rgb(${Math.round(255 * a)},0,0)`
    ctx.beginPath()
    ctx.ellipse(x, y, 1.8, 1.3, -0.4, 0, TAU)
    ctx.fill()
    ctx.fillRect(x + 1.1, y - 6, 0.9, 6)
    ctx.fillRect(x + 1.1, y - 6, 3, 1)
  }

  private drawLooseLeaves(ctx: CanvasRenderingContext2D, t: number) {
    const ts = this.layout.treeScale
    const tx = this.layout.tree
    const ty = this.groundY(tx) - 80 * ts
    // A few leaves torn off in the gusts, tumbling down a short way downwind.
    for (let i = 0; i < 5; i++) {
      const period = 7 + i * 1.9
      const c = ((((t + i * 3.3) % period) + period) % period) / period
      const g = wind(t - c * 3)
      const x = tx + (10 + i * 5) * ts + c * (40 + 50 * g) * ts
      const y = ty + i * 6 * ts + c * 70 * ts + Math.sin(c * 8 + i) * 4 * ts
      if (y > this.groundY(x) - 1) continue
      const spin = c * 14 + i
      const fade = Math.sin(c * Math.PI)
      ctx.fillStyle = tone(0.2 + 0.25 * fade, DEPTH.leaf)
      ctx.beginPath()
      ctx.ellipse(x, y, 1.6, 0.6 + 0.7 * Math.abs(Math.sin(spin)), spin, 0, TAU)
      ctx.fill()
    }
  }
}

function puff(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  a: number
) {
  if (a <= 0.005) return
  const grad = ctx.createRadialGradient(x, y, 0, x, y, r)
  grad.addColorStop(0, `rgb(${Math.round(255 * a)},0,0)`)
  grad.addColorStop(1, "rgb(0,0,0)")
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.fill()
}

function dot(a: V3, b: V3) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

function cross(a: V3, b: V3): V3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ]
}

function norm(a: V3): V3 {
  const l = Math.hypot(a[0], a[1], a[2]) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
