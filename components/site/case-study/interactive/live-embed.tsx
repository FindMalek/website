"use client"

import { useState } from "react"
import Image from "next/image"
import { ArrowUpRightIcon, PlayIcon } from "lucide-react"

import { track } from "@/lib/track"

import { Frame } from "./frame"

// The real app, running on my home lab, inside the page. It loads only when
// asked, so the case study stays light. Until the app allows being framed
// (`embeddable`), the button opens it in a new tab instead.
export function LiveEmbed({
  src,
  poster,
  title,
  caption,
  embeddable = false,
  aspect = "16/10",
}: {
  src: string
  poster: string
  title: string
  caption?: string
  embeddable?: boolean
  aspect?: string
}) {
  const [live, setLive] = useState(false)

  return (
    <Frame
      caption={
        <>
          {caption}{" "}
          <a
            href={src}
            target="_blank"
            rel="noreferrer"
            className="link-underline inline-flex items-center gap-0.5"
          >
            Open in a new tab <ArrowUpRightIcon className="size-3" />
          </a>
        </>
      }
      hint={live ? "Live" : embeddable ? "Click to load" : "Opens in a new tab"}
    >
      <div className="relative w-full" style={{ aspectRatio: aspect }}>
        {live ? (
          <iframe
            src={src}
            title={title}
            loading="lazy"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            allow="autoplay; clipboard-write; fullscreen"
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <>
            <Image
              src={poster}
              alt=""
              fill
              sizes="(min-width: 680px) 640px, 100vw"
              className="object-cover object-top"
            />
            <div className="bg-background/30 absolute inset-0 grid place-items-center backdrop-blur-[2px]">
              {embeddable ? (
                <button
                  type="button"
                  onClick={() => {
                    track("demo-embed-open", { title })
                    setLive(true)
                  }}
                  className="bg-foreground text-background flex h-11 items-center gap-2 rounded-full px-5 text-[0.875rem] font-medium shadow-xl"
                >
                  <PlayIcon className="size-4" /> Try {title} here
                </button>
              ) : (
                <a
                  href={src}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-foreground text-background flex h-11 items-center gap-2 rounded-full px-5 text-[0.875rem] font-medium shadow-xl"
                >
                  <PlayIcon className="size-4" /> Open the live {title}
                </a>
              )}
            </div>
          </>
        )}
      </div>
    </Frame>
  )
}
