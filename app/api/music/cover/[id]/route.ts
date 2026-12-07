import { fetchCoverArt } from "@/lib/navidrome"
import { clientIp, rateLimit } from "@/lib/rate-limit"

const COVER_ID = /^[\w-]{1,100}$/

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  if (!COVER_ID.test(id)) return new Response(null, { status: 400 })

  const allowed = rateLimit({
    key: `cover:${clientIp(request.headers)}`,
    limit: 60,
    windowMs: 60_000,
  })
  if (!allowed.ok) return new Response(null, { status: 429 })

  const cover = await fetchCoverArt(id)
  if (!cover) return new Response(null, { status: 404 })

  return new Response(cover.body, {
    headers: {
      "Content-Type": cover.headers.get("content-type") ?? "image/jpeg",
      "Cache-Control": "public, max-age=86400, s-maxage=86400, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  })
}
