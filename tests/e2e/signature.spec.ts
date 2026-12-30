import { expect, test } from "./fixtures"

test("the copied signature points at the live site", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto("/signature")
  await page
    .getByRole("button", { name: "Copy full signature", exact: true })
    .click()
  await expect(page.getByText("Signature copied")).toBeVisible()
  const html = await page.evaluate(async () => {
    const [item] = await navigator.clipboard.read()
    return (await item.getType("text/html")).text()
  })
  const sources = [...html.matchAll(/src="([^"]+)"/g)].map((match) => match[1])
  expect(sources).toEqual([
    "https://www.malekgarahellal.com/signature/banner.gif",
  ])
  expect(html).toContain('href="https://github.com/FindMalek"')
  expect(html).toContain('href="https://www.linkedin.com/in/findmalek/"')
  for (const source of sources) {
    const image = await page.request.get(new URL(source).pathname)
    expect(image.headers()["content-type"]).toMatch(/^image\//)
  }
})

// Emails already sent and signatures saved in Gmail point at these.
for (const file of ["galaxy.gif", "avatar.png"]) {
  test(`earlier signatures still load ${file}`, async ({ page }) => {
    const image = await page.request.get(`/signature/${file}`)
    expect(image.headers()["content-type"]).toMatch(/^image\//)
  })
}
