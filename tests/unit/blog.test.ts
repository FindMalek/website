import type { Post } from "content-collections"
import { describe, expect, it } from "vitest"

import { siteConfig } from "@/config/site"
import { getPostMarkdown } from "@/lib/blog"

const post = (content: string) => ({ title: "Title", content }) as Post

describe("getPostMarkdown", () => {
  it("drops author notes and interactive blocks but keeps the prose", () => {
    const markdown = getPostMarkdown(
      post(
        [
          "{/* TODO(malek): add a chart */}",
          "Before.",
          "",
          "<SpecSlicer />",
          "",
          '<Frame caption="x">',
          "  inside the frame",
          "</Frame>",
          "",
          "After.",
        ].join("\n")
      )
    )

    expect(markdown).toBe("# Title\n\nBefore.\n\nAfter.\n")
  })

  it("makes root-relative links absolute and leaves the rest alone", () => {
    const markdown = getPostMarkdown(
      post("[a](/blog/x) [b](//cdn.example.com/y) [c](https://example.com)")
    )

    expect(markdown).toContain(`[a](${siteConfig.url}/blog/x)`)
    expect(markdown).toContain("[b](//cdn.example.com/y)")
    expect(markdown).toContain("[c](https://example.com)")
  })
})
