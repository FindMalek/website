import { expect, test } from "./fixtures"

test("a streaming answer fades in word by word", async ({ page }) => {
  test.slow()
  await page.addInitScript(() => {
    const realFetch = window.fetch
    window.fetch = async (input, init) => {
      if (!String(input).endsWith("/api/chat")) return realFetch(input, init)
      const encoder = new TextEncoder()
      const stream = new ReadableStream({
        async start(out) {
          const send = (part: object) =>
            out.enqueue(encoder.encode(`data: ${JSON.stringify(part)}\n\n`))
          send({ type: "start" })
          send({ type: "text-start", id: "t" })
          for (let word = 1; word <= 60; word++) {
            send({ type: "text-delta", id: "t", delta: `word${word} ` })
            await new Promise((resolve) => setTimeout(resolve, 25))
          }
          send({ type: "text-end", id: "t" })
          send({ type: "finish" })
          out.close()
        },
      })
      return new Response(stream, {
        headers: {
          "content-type": "text/event-stream",
          "x-vercel-ai-ui-message-stream": "v1",
        },
      })
    }
  })
  await page.goto("/")
  await page.getByRole("button", { name: "Ask me about my work" }).click()
  const input = page.getByRole("textbox", { name: "Ask a question" })
  await input.fill("hello")
  await input.press("Enter")

  const words = page.locator("[data-sd-animate]")
  await expect(words.first()).toHaveCSS("animation-name", "sd-fadeIn")
  await expect(page.getByText("word60")).toBeVisible({ timeout: 30_000 })
  await expect
    .poll(() =>
      words.evaluateAll(
        (all) =>
          all.filter((word) => getComputedStyle(word).opacity !== "1").length
      )
    )
    .toBe(0)
})
