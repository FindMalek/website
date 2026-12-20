import { TRAVEL_DESCRIPTION } from "@/config/travel"
import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  renderOgCard,
} from "@/lib/og-image"
import { getLiveTravel } from "@/lib/travel"

export const alt = "Where Malek Gara-Hellal is working from lately"
export const size = OG_IMAGE_SIZE
export const contentType = OG_IMAGE_CONTENT_TYPE
export default async function Image() {
  const { location, stops } = await getLiveTravel()

  return renderOgCard({
    section: "travel",
    title: "On the road",
    description: TRAVEL_DESCRIPTION,
    specs: [
      { label: "Now", value: `${location.city}, ${location.country}` },
      { label: "Stops", value: String(stops.length) },
    ],
  })
}
