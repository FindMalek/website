import { readFile } from "node:fs/promises"
import { extname, join } from "node:path"

import { ImageResponse } from "next/og"

import { siteConfig } from "@/config/site"

export const OG_IMAGE_SIZE = { width: 1200, height: 630 }
export const OG_IMAGE_CONTENT_TYPE = "image/png"

const SITE_HOST = new URL(siteConfig.url).host.replace(/^www\./, "")

// Satori only decodes png/jpeg; webp/svg/gif sources render the text-only card.
const MIME_BY_EXTENSION: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
}

async function readPublicImage(publicPath?: string) {
  if (!publicPath) return null
  const mime = MIME_BY_EXTENSION[extname(publicPath).toLowerCase()]
  if (!mime) return null
  try {
    const file = await readFile(join(process.cwd(), "public", publicPath))
    return `data:${mime};base64,${file.toString("base64")}`
  } catch {
    return null
  }
}

function truncate(text: string, max: number) {
  if (text.length <= max) return text
  return `${text.slice(0, max).replace(/\s+\S*$/, "")}…`
}

interface CaseStudyOgImageProps {
  eyebrow: string
  title: string
  description: string
  meta?: string
  imagePath?: string
}

export async function renderCaseStudyOgImage({
  eyebrow,
  title,
  description,
  meta,
  imagePath,
}: CaseStudyOgImageProps) {
  const [image, avatar] = await Promise.all([
    readPublicImage(imagePath),
    readPublicImage("/author.jpg"),
  ])

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#0a0a0a",
          color: "#fafafa",
          padding: 64,
          gap: 48,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div
              style={{
                fontSize: 22,
                letterSpacing: 3,
                textTransform: "uppercase",
                color: "#a3a3a3",
              }}
            >
              {truncate(eyebrow, 60)}
            </div>
            <div
              style={{
                fontSize: image ? 60 : 72,
                fontWeight: 700,
                lineHeight: 1.05,
              }}
            >
              {truncate(title, 48)}
            </div>
            <div style={{ fontSize: 28, lineHeight: 1.35, color: "#d4d4d4" }}>
              {truncate(description, image ? 150 : 210)}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            {avatar && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatar}
                alt=""
                width={56}
                height={56}
                style={{ borderRadius: 9999, objectFit: "cover" }}
              />
            )}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 24, fontWeight: 600 }}>
                Malek Gara-Hellal
              </div>
              <div style={{ fontSize: 20, color: "#a3a3a3" }}>
                {meta ? `${SITE_HOST} · ${meta}` : SITE_HOST}
              </div>
            </div>
          </div>
        </div>
        {image && (
          <div
            style={{
              display: "flex",
              width: 440,
              height: "100%",
              borderRadius: 24,
              overflow: "hidden",
              border: "1px solid #262626",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt=""
              width={440}
              height={502}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
        )}
      </div>
    ),
    OG_IMAGE_SIZE
  )
}
