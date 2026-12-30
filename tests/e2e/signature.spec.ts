import { expect, test } from "./fixtures"

test("the copied signature points at the live site", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto("/signature")
  await page.getByRole("button", { name: "Copy full signature HTML" }).click()
  await expect(page.getByText("HTML copied")).toBeVisible()
  const html = await page.evaluate(() => navigator.clipboard.readText())
  const sources = [...html.matchAll(/src="([^"]+)"/g)].map((match) => match[1])
  expect(sources).toEqual([
    "https://www.malekgarahellal.com/signature/avatar.png",
    "https://www.malekgarahellal.com/signature/galaxy.gif",
  ])
  for (const source of sources) {
    const image = await page.request.get(new URL(source).pathname)
    expect(image.headers()["content-type"]).toMatch(/^image\//)
  }
})
