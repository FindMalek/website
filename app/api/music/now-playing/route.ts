import { getCurrentTrackCached } from "@/lib/navidrome"

export const dynamic = "force-dynamic"

export async function GET() {
  const track = await getCurrentTrackCached()

  return Response.json(track, {
    headers: {
      "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
    },
  })
}
