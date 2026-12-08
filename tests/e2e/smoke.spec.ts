import { expect, test } from "./fixtures"

test("homepage renders the intro", async ({ page }) => {
  await page.goto("/")
  await expect(
    page.getByRole("heading", { level: 1, name: "Malek Gara-Hellal" })
  ).toBeVisible()
  await expect(page).toHaveTitle(/Malek Gara-Hellal/)
})

test("a case study renders", async ({ page }) => {
  await page.goto("/projects/lodesong")
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  await expect(page).toHaveTitle(/lodesong/i)
})

test("the dock opens the chat input", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: "Ask me about my work" }).click()
  await expect(
    page.getByRole("textbox", { name: "Ask a question" })
  ).toBeFocused()
})

test("the archive lists projects", async ({ page }) => {
  await page.goto("/archive")
  await expect(
    page.getByRole("heading", { level: 1, name: "Everything else" })
  ).toBeVisible()
  await expect(page.locator('a[href^="/projects/"]').first()).toBeVisible()
})

test("an unknown route is a 404", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist")
  expect(response?.status()).toBe(404)
  await expect(
    page.getByRole("heading", { level: 1, name: "Nothing here" })
  ).toBeVisible()
})
