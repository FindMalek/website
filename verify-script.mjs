import { chromium } from "playwright"
import fs from "node:fs"
const BASE = process.env.BASE ?? "http://localhost:3212"
const out = process.argv[2]
const xml = await (await fetch(BASE + "/sitemap.xml")).text()
const routes = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname)
routes.push("/nope", "/work/nope", "/projects/nope", "/blog/nope")
const browser = await chromium.launch()
const results = []
for (const [w, h, theme] of [[1440, 900, "dark"], [375, 812, "light"]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: theme, reducedMotion: "reduce" })
  await ctx.addInitScript((t) => { try { localStorage.setItem("theme", t) } catch {} }, theme)
  for (const r of routes) {
    const page = await ctx.newPage()
    const errors = []
    page.on("console", (m) => { if (m.type() === "error" && !m.text().startsWith("Failed to load resource: the server responded with a status of 404")) errors.push(m.text()) })
    page.on("pageerror", (e) => errors.push(String(e)))
    const res = await page.goto(BASE + r, { waitUntil: "load" }); await page.waitForTimeout(1200)
    await page.waitForTimeout(300)
    const info = await page.evaluate(() => ({ h1: document.querySelectorAll("h1").length, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }))
    results.push({ w, r, status: res.status(), ...info, errors })
    await page.close()
  }
  await ctx.close()
}
// keyboard reach + accessible names on findplate
const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, reducedMotion: "reduce" })
const page = await ctx.newPage()
await page.goto(BASE + "/projects/findplate", { waitUntil: "networkidle" })
const regions = page.getByRole("region", { name: /diagram/ })
const n = await regions.count()
const kb = []
for (let i = 0; i < n; i++) {
  const r = regions.nth(i)
  await r.focus()
  const focused = await r.evaluate((el) => document.activeElement === el)
  await page.keyboard.press("ArrowRight"); await page.keyboard.press("ArrowRight"); await page.keyboard.press("ArrowRight")
  await page.waitForTimeout(300)
  const s = await r.evaluate((el) => ({ scrollLeft: el.scrollLeft, sw: el.scrollWidth, cw: el.clientWidth }))
  kb.push({ i, focused, ...s })
}
const imgNames = {}
for (const slug of ["findplate", "sonaraem"]) {
  await page.goto(BASE + "/projects/" + slug, { waitUntil: "networkidle" })
  imgNames[slug] = await page.$$eval("svg[role=img]", (els) => els.map((e) => { const id = e.getAttribute("aria-labelledby"); return { id, resolves: !!(id && document.getElementById(id)), name: id && document.getElementById(id)?.textContent.slice(0, 50) } }))
}
// rail on project pages at xl
const rail = {}
const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" })
const p2 = await ctx2.newPage()
for (const slug of ["zero-locker", "sonaraem", "findmalek", "keep-dashboard", "findplate"]) {
  await p2.goto(BASE + "/projects/" + slug, { waitUntil: "networkidle" })
  await p2.waitForTimeout(300)
  rail[slug] = await p2.$$eval('nav[aria-label="On this page"] a', (as) => as.map((a) => a.textContent.trim()))
}
await browser.close()
const bad = results.filter((x) => x.errors.length || x.h1 !== 1 || x.sw > x.cw)
fs.writeFileSync(out, JSON.stringify({ results, kb, imgNames, rail }, null, 1))
console.log("routes checked:", results.length)
console.log("problems:", JSON.stringify(bad, null, 1))
console.log("statuses 404:", results.filter((x) => x.status === 404).map((x) => x.w + x.r).join(" "))
console.log("kb:", JSON.stringify(kb))
console.log("img:", JSON.stringify(imgNames))
console.log("rail:", JSON.stringify(rail))
