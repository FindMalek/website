import { readFile } from "node:fs/promises"
import { extname, join } from "node:path"

import { ImageResponse } from "next/og"

import { siteConfig } from "@/config/site"

export const OG_IMAGE_SIZE = { width: 1200, height: 630 }
export const OG_IMAGE_CONTENT_TYPE = "image/png"

const SITE_HOST = new URL(siteConfig.url).host.replace(/^www\./, "")

// The dark theme tokens from styles/globals.css, converted from oklch.
const COLOR = {
  background: "#0a0a0a",
  foreground: "#e8e8e8",
  muted: "#989898",
  faint: "#868686",
  hairline: "rgba(255, 255, 255, 0.09)",
  signal: "#5ba0fa",
}

const FRAME = 32
const PADDING = 64

// Satori only decodes png/jpeg; webp/svg/gif sources render the card without
// the image instead of failing the build.
const MIME_BY_EXTENSION: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
}

async function readDataUrl(path: string) {
  const mime = MIME_BY_EXTENSION[extname(path).toLowerCase()]
  if (!mime) return null
  try {
    const file = await readFile(path)
    return `data:${mime};base64,${file.toString("base64")}`
  } catch {
    return null
  }
}

const readPublicImage = (publicPath?: string) =>
  publicPath
    ? readDataUrl(join(process.cwd(), "public", publicPath))
    : Promise.resolve(null)

const font = (file: string) =>
  readFile(join(process.cwd(), "assets", "fonts", file))

// Satori lays words out without GPOS kerning but draws them with it, so
// kerned words leave a visible gap after them. Dropping the table from the
// sans keeps word spacing even; the mono has no kerning to lose.
function withoutKerning(font: Buffer) {
  const count = font.readUInt16BE(4)
  const records = Array.from({ length: count }, (_, i) => 12 + i * 16).filter(
    (at) => !["GPOS", "kern"].includes(font.toString("latin1", at, at + 4))
  )
  const directory = Buffer.from(font.subarray(0, 12 + records.length * 16))
  directory.writeUInt16BE(records.length, 4)
  records.forEach((at, i) => font.copy(directory, 12 + i * 16, at, at + 16))
  // Table offsets are absolute, so every table body stays where it was.
  return Buffer.concat([directory, font.subarray(directory.length)])
}

// Cached for the whole build so each card doesn't re-read the fonts.
let assets: ReturnType<typeof loadAssets> | undefined
async function loadAssets() {
  const [sans, sansMedium, sansSemiBold, mono, galaxy, avatar] =
    await Promise.all([
      font("Geist-Regular.ttf").then(withoutKerning),
      font("Geist-Medium.ttf").then(withoutKerning),
      font("Geist-SemiBold.ttf").then(withoutKerning),
      font("GeistMono-Regular.ttf"),
      // The homepage banner, rendered by scripts/galaxy-banner.mjs.
      readDataUrl(join(process.cwd(), "assets", "og", "galaxy-dark.png")),
      readPublicImage("/about/malek.jpg"),
    ])
  return {
    galaxy,
    avatar,
    fonts: [
      { name: "Geist", data: sans, weight: 400 as const },
      { name: "Geist", data: sansMedium, weight: 500 as const },
      { name: "Geist Mono", data: mono, weight: 400 as const },
      { name: "Geist", data: sansSemiBold, weight: 600 as const },
    ],
  }
}

function truncate(text: string, max: number) {
  if (text.length <= max) return text
  return `${text.slice(0, max).replace(/[\s,.;:]+\S*$/, "")}…`
}

// Steps down so titles up to ~110 characters fit in three lines.
function pickTitleSize(length: number, withImage: boolean) {
  const steps = withImage
    ? [
        [10, 72],
        [20, 60],
      ]
    : [
        [14, 80],
        [28, 64],
        [48, 52],
        [72, 44],
      ]
  return steps.find(([max]) => length <= max)?.[1] ?? (withImage ? 48 : 40)
}

export function yearOf(...dates: (string | undefined)[]) {
  for (const date of dates) {
    if (date === "Present") return "now"
    const years = date?.match(/\d{4}/g)
    if (years) return years[years.length - 1]
  }
  return undefined
}

export interface OgSpec {
  label: string
  value: string
}

export interface OgCardProps {
  /** The page kind in the header line: "case study", "blog", ... */
  section: string
  title: string
  description?: string
  /** Extra header segment after the section, usually a year. */
  stamp?: string
  /** Up to three label/value pairs, set like a spec sheet. */
  specs?: OgSpec[]
  /** A png/jpg under public/ shown as a figure; anything else is skipped. */
  imagePath?: string
  imageCaption?: string
}

function CornerMark({ x, y }: { x: "left" | "right"; y: "top" | "bottom" }) {
  const arm = 14
  const offset = FRAME - arm / 2
  return (
    <div
      style={{
        position: "absolute",
        [x]: offset,
        [y]: offset,
        width: arm,
        height: arm,
        display: "flex",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: arm / 2,
          top: 0,
          width: 1,
          height: arm,
          background: COLOR.muted,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: arm / 2,
          width: arm,
          height: 1,
          background: COLOR.muted,
        }}
      />
    </div>
  )
}

// Ticks along the frame's bottom edge, a major one every fifth.
function Ruler() {
  const step = 16
  const count = Math.floor((1200 - FRAME * 2) / step)
  return (
    <div
      style={{
        position: "absolute",
        left: FRAME,
        bottom: FRAME,
        width: 1200 - FRAME * 2,
        height: 10,
        display: "flex",
        alignItems: "flex-end",
      }}
    >
      {Array.from({ length: count + 1 }, (_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: i * step,
            bottom: 0,
            width: 1,
            height: i % 5 === 0 ? 10 : 5,
            background: i % 5 === 0 ? COLOR.faint : COLOR.hairline,
          }}
        />
      ))}
    </div>
  )
}

export async function renderOgCard({
  section,
  title,
  description,
  stamp,
  specs = [],
  imagePath,
  imageCaption,
}: OgCardProps) {
  assets ??= loadAssets()
  const [{ galaxy, avatar, fonts }, image] = await Promise.all([
    assets,
    readPublicImage(imagePath),
  ])

  const titleSize = pickTitleSize(title.length, !!image)
  const mono = { fontFamily: "Geist Mono", letterSpacing: 2.4 } as const

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: COLOR.background,
          color: COLOR.foreground,
          fontFamily: "Geist",
        }}
      >
        {galaxy && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={galaxy}
            alt=""
            width={1200}
            height={630}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              opacity: image ? 0.55 : 1,
            }}
          />
        )}

        {/* Pulls the galaxy's haze back behind the title. */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1200,
            height: 630,
            display: "flex",
            backgroundImage: image
              ? "linear-gradient(90deg, rgba(10,10,10,0.85) 0%, rgba(10,10,10,0.5) 55%, rgba(10,10,10,0.2) 100%)"
              : "linear-gradient(90deg, rgba(10,10,10,0.8) 0%, rgba(10,10,10,0.55) 42%, rgba(10,10,10,0) 68%)",
          }}
        />

        <div
          style={{
            position: "absolute",
            left: FRAME,
            top: FRAME,
            right: FRAME,
            bottom: FRAME,
            border: `1px solid ${COLOR.hairline}`,
            display: "flex",
          }}
        />
        <CornerMark x="left" y="top" />
        <CornerMark x="right" y="top" />
        <CornerMark x="left" y="bottom" />
        <CornerMark x="right" y="bottom" />
        <Ruler />

        <div
          style={{
            position: "absolute",
            left: PADDING,
            top: PADDING,
            right: PADDING,
            bottom: PADDING,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 15,
              textTransform: "uppercase",
              color: COLOR.faint,
              ...mono,
            }}
          >
            <div style={{ display: "flex", gap: 14 }}>
              <span>{SITE_HOST}</span>
              <span>/</span>
              {/* The card's one use of the signal blue. */}
              <span style={{ color: COLOR.signal }}>{section}</span>
              {stamp && <span>/</span>}
              {stamp && <span>{stamp}</span>}
            </div>
            <span>35.76° N 10.81° E</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 48 }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                gap: 22,
                maxWidth: image ? 560 : 680,
              }}
            >
              <div
                style={{
                  fontSize: titleSize,
                  fontWeight: 600,
                  lineHeight: 1.04,
                  letterSpacing: -titleSize * 0.035,
                }}
              >
                {truncate(title, 110)}
              </div>
              {description && (
                <div
                  style={{
                    fontSize: 24,
                    lineHeight: 1.45,
                    color: COLOR.muted,
                  }}
                >
                  {truncate(description, image || titleSize <= 44 ? 115 : 160)}
                </div>
              )}
            </div>

            {image && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  marginLeft: "auto",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    width: 460,
                    height: 288,
                    border: `1px solid ${COLOR.hairline}`,
                    borderRadius: 12,
                    overflow: "hidden",
                    background: COLOR.background,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image}
                    alt=""
                    width={460}
                    height={288}
                    style={{ objectFit: "cover", objectPosition: "top" }}
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 13,
                    textTransform: "uppercase",
                    color: COLOR.faint,
                    ...mono,
                  }}
                >
                  <span>Fig. 01</span>
                  {imageCaption && <span>{truncate(imageCaption, 30)}</span>}
                </div>
              </div>
            )}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              paddingBottom: 6,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              {avatar && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatar}
                  alt=""
                  width={48}
                  height={48}
                  style={{
                    borderRadius: 12,
                    objectFit: "cover",
                    border: `1px solid ${COLOR.hairline}`,
                  }}
                />
              )}
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span style={{ fontSize: 21, fontWeight: 500 }}>
                  {siteConfig.author.name}
                </span>
                <span
                  style={{
                    fontSize: 13,
                    textTransform: "uppercase",
                    color: COLOR.faint,
                    ...mono,
                  }}
                >
                  Senior full-stack engineer
                </span>
              </div>
            </div>

            {specs.length > 0 && (
              <div style={{ display: "flex" }}>
                {specs.slice(0, 3).map((spec) => (
                  <div
                    key={spec.label}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 6,
                      paddingLeft: 20,
                      marginLeft: 20,
                      borderLeft: `1px solid ${COLOR.hairline}`,
                      maxWidth: 230,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 12,
                        textTransform: "uppercase",
                        color: COLOR.faint,
                        ...mono,
                      }}
                    >
                      {spec.label}
                    </span>
                    <span
                      style={{
                        fontFamily: "Geist Mono",
                        fontSize: 16,
                        color: COLOR.foreground,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {truncate(spec.value, 20)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    ),
    { ...OG_IMAGE_SIZE, fonts }
  )
}
