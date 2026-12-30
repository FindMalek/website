import { expect, test } from "./fixtures"

test("a streaming answer fades in word by word", async ({ page }) => {
  test.slow()
  await page.addInitScript(() => {
    const fades: Record<string, number> = {}
    Object.assign(window, { fades })
    document.addEventListener("transitionend", (event) => {
      const word = event.target as HTMLElement
      if (word.matches("[data-sd-animate]") && event.elapsedTime >= 0.2) {
        fades[word.innerText] = (fades[word.innerText] ?? 0) + 1
      }
    })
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

  await expect(page.getByText("word60")).toBeVisible({ timeout: 30_000 })
  const fades = await page.evaluate(
    () => (window as unknown as { fades: Record<string, number> }).fades
  )
  expect(Object.keys(fades).length).toBeGreaterThan(20)
  expect(Math.max(...Object.values(fades))).toBe(1)
})
