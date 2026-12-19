// Pages showing where I am today must render per request: the build has no
// TRAVEL_STOPS, so a prerendered or ISR copy shows the committed list or an
// earlier day. Run after `pnpm build`.
import { readFileSync } from "node:fs"

const LIVE = ["/", "/travel", "/travel/opengraph-image"]

const { routes } = JSON.parse(
  readFileSync(".next/prerender-manifest.json", "utf8")
)
const prerendered = LIVE.filter((route) => route in routes)

if (prerendered.length > 0) {
  console.error(
    `Prerendered, should render per request: ${prerendered.join(", ")}`
  )
  process.exit(1)
}
console.log(`Rendered per request: ${LIVE.join(", ")}`)
