// node render.mjs <repo> <outdir>
import { chromium } from "playwright"
import { writeFileSync } from "node:fs"
import { join } from "node:path"

const [repo, out] = process.argv.slice(2)
const font = (f) => `file://${join(repo, "assets/fonts", f)}`

const THEMES = {
  dark: {
    bg: "#0a0a0a",
    fg: "#ececec",
    muted: "#a3a3a3",
    faint: "#8a8a8a",
    line: "rgba(255,255,255,0.10)",
    tick: "rgba(255,255,255,0.22)",
    signal: "#5ba0fa",
    galaxy: "galaxy-dark.png",
    card: "rgba(20,20,20,0.78)",
    ring: "rgba(255,255,255,0.12)",
  },
  light: {
    bg: "#fafafa",
    fg: "#1c1c1c",
    muted: "#6b6b6b",
    faint: "#7a7a7a",
    line: "rgba(0,0,0,0.09)",
    tick: "rgba(0,0,0,0.22)",
    signal: "#2f63d9",
    galaxy: "galaxy-light.png",
    card: "rgba(255,255,255,0.82)",
    ring: "rgba(0,0,0,0.10)",
  },
}

const base = (t) => `
@font-face{font-family:Geist;src:url(${font("Geist-Regular.ttf")});font-weight:400}
@font-face{font-family:Geist;src:url(${font("Geist-Medium.ttf")});font-weight:500}
@font-face{font-family:Geist;src:url(${font("Geist-SemiBold.ttf")});font-weight:600}
@font-face{font-family:GeistMono;src:url(${font("GeistMono-Regular.ttf")})}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:${t.bg};color:${t.fg};font-family:Geist;-webkit-font-smoothing:antialiased}
.mono{font-family:GeistMono;text-transform:uppercase;letter-spacing:.14em;font-size:15px;color:${t.faint}}
.sig{color:${t.signal}}
.frame{position:absolute;inset:24px;border:1px solid ${t.line}}
.x{position:absolute;width:15px;height:15px}
.x::before,.x::after{content:"";position:absolute;background:${t.tick}}
.x::before{left:7px;top:0;width:1px;height:15px}
.x::after{top:7px;left:0;height:1px;width:15px}
`

const corners = `
<div class="x" style="left:17px;top:17px"></div><div class="x" style="right:17px;top:17px"></div>
<div class="x" style="left:17px;bottom:17px"></div><div class="x" style="right:17px;bottom:17px"></div>`

const ruler = (t, width, bottom) =>
  `<div style="position:absolute;left:24px;right:24px;bottom:${bottom}px;height:8px">${Array.from(
    { length: Math.floor((width - 48) / 40) + 1 },
    (_, i) =>
      `<i style="position:absolute;left:${i * 40}px;bottom:0;width:1px;height:${i % 5 ? 5 : 9}px;background:${t.tick}"></i>`
  ).join("")}</div>`

function banner(t) {
  const W = 1200,
    H = 400
  return `<!doctype html><html><head><style>${base(t)}
body{width:${W}px;height:${H}px;position:relative;overflow:hidden}
.sky{position:absolute;inset:0;background:url(file://${join(repo, "assets/og", t.galaxy)}) right -60px top -70px/1200px 630px no-repeat;image-rendering:pixelated}
.fade{position:absolute;inset:0;background:linear-gradient(90deg,${t.bg} 0%,${t.bg}00 62%)}
</style></head><body>
<div class="sky"></div><div class="fade"></div>
<div class="frame"></div>${corners}
<div class="mono" style="position:absolute;left:64px;top:58px">malekgarahellal.com <span style="opacity:.6">/</span> <span class="sig">source</span> <span style="opacity:.6">/</span> 2026</div>
<div style="position:absolute;left:64px;top:132px;display:flex;align-items:center;gap:22px">
  <img src="file://${join(repo, "public/author.jpg")}" style="width:84px;height:84px;border-radius:20px;object-fit:cover;box-shadow:0 0 0 1px ${t.ring}">
  <div>
    <div style="font-size:58px;font-weight:600;letter-spacing:-0.025em;line-height:1.05">Malek Gara-Hellal</div>
    <div style="margin-top:10px;font-size:23px;color:${t.muted}">Senior full-stack engineer · Monastir, Tunisia</div>
  </div>
</div>
<div style="position:absolute;left:64px;top:256px;font-size:23px;line-height:1.5;color:${t.muted};max-width:640px">The source of my portfolio. Next.js, MDX, a small AI chat, and a home lab that builds a preview for every pull request.</div>
${ruler(t, W, 24)}
</body></html>`
}

function diagram(t) {
  const W = 1200,
    H = 470
  const box = (x, y, w, label, sub, accent = false) => `
<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;padding:16px 18px;border:1px solid ${accent ? t.signal : t.line};border-radius:14px;background:${t.card}">
  <div class="mono" style="font-size:11px;${accent ? `color:${t.signal}` : ""}">${label}</div>
  <div style="margin-top:8px;font-size:16px;line-height:1.45;color:${t.fg}">${sub}</div>
</div>`
  const line = (x1, y1, x2, y2, dashed = false) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${t.tick}" stroke-width="1.25" ${dashed ? 'stroke-dasharray="4 5"' : ""} marker-end="url(#a)"/>`
  return `<!doctype html><html><head><style>${base(t)}
body{width:${W}px;height:${H}px;position:relative;overflow:hidden}
</style></head><body>
<div class="frame"></div>${corners}
<div class="mono" style="position:absolute;left:56px;top:52px">how it's built</div>
<svg width="${W}" height="${H}" style="position:absolute;inset:0">
<defs><marker id="a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L8,4 L0,8" fill="none" stroke="${t.tick}" stroke-width="1.25"/></marker></defs>
${line(306, 170, 362, 170)}
${line(306, 330, 362, 330)}
${line(626, 170, 682, 170)}
${line(626, 330, 682, 330)}
${line(946, 170, 990, 236, true)}
${line(946, 330, 990, 274, true)}
</svg>
${box(56, 104, 250, "pull request", "Any branch on<br>FindMalek/website")}
${box(56, 264, 250, "main", "Merged work,<br>squash only")}
${box(376, 104, 250, "github actions", "Lint and build, plus<br>a preview per push")}
${box(376, 264, 250, "dokploy webhook", "A push to main<br>starts the build")}
${box(696, 104, 250, "home lab · preview", "pr-N app, built from<br>the repo Dockerfile", true)}
${box(696, 264, 250, "home lab · production", "Same Dockerfile,<br>built from main", true)}
${box(1004, 184, 140, "observe", "GlitchTip<br>OpenObserve<br>Umami")}
<div class="mono" style="position:absolute;left:56px;bottom:56px;letter-spacing:.1em">Next.js 16 · App Router · Tailwind v4 · MDX · AI SDK · Node 24 · Docker</div>
</body></html>`
}

const browser = await chromium.launch()
for (const [name, t] of Object.entries(THEMES)) {
  for (const [kind, html, w, h] of [
    ["banner", banner(t), 1200, 400],
    ["stack", diagram(t), 1200, 470],
  ]) {
    const file = join(out, `${kind}-${name}.html`)
    writeFileSync(file, html)
    const page = await browser.newPage({
      viewport: { width: w, height: h },
      deviceScaleFactor: 2,
    })
    await page.goto(`file://${file}`)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(200)
    await page.screenshot({ path: join(out, `${kind}-${name}.raw.png`) })
    await page.close()
  }
}
await browser.close()
