import { getCurrentTrackCached } from "@/lib/navidrome"

export const dynamic = "force-dynamic"

export async function GET() {
  const track = await getCurrentTrackCached()

  return Response.json(track, {
    headers: {
      "Cache-Control": "no-store",
    },
  })
}
