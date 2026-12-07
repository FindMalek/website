// Usage: pnpm dev, then PLAYWRIGHT=<path to playwright> node scripts/night-sky-still.mjs [base url]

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
    await context.addInitScript((t) => {
      localStorage.setItem("theme", t)
      window.nightSkyStill = true
    }, theme)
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
