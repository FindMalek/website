// Renders the footer scene (components/site/night-sky) once, as the reduced-
// motion still, and saves it for browsers without WebGL or with scripts off.
// It reads the canvas back at its real size, one pixel per 2px dither cell,
// so the PNGs stay small and are drawn back up with image-rendering: pixelated.
//
//   pnpm dev -p 3000
//   PLAYWRIGHT=/path/to/node_modules/playwright node scripts/night-sky-still.mjs [http://localhost:3000]
//
// Writes public/footer/night-sky-{wide,narrow}-{dark,light}.png.

import { mkdirSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const { chromium } = await import(process.env.PLAYWRIGHT ?? "playwright")
const base = process.argv[2] ?? "http://localhost:3000"
const out = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "public",
  "footer"
)
mkdirSync(out, { recursive: true })

const browser = await chromium.launch()
for (const theme of ["dark", "light"]) {
  for (const [name, width, height] of [
    ["wide", 1440, 900],
    ["narrow", 375, 812],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      colorScheme: theme,
      reducedMotion: "reduce",
    })
    await context.addInitScript((t) => localStorage.setItem("theme", t), theme)
    const page = await context.newPage()
    await page.goto(base, { waitUntil: "networkidle" })
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    const canvas = page.locator(".night-sky-canvas")
    await page.waitForFunction(
      () =>
        getComputedStyle(document.querySelector(".night-sky-canvas"))
          .opacity === "1"
    )
    const url = await canvas.evaluate((c) => c.toDataURL("image/png"))
    const file = join(out, `night-sky-${name}-${theme}.png`)
    writeFileSync(file, Buffer.from(url.split(",")[1], "base64"))
    console.log(file)
    await context.close()
  }
}
await browser.close()
