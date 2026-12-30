import { existsSync } from "node:fs"

import { expect, test } from "vitest"

import { siteConfig } from "@/config/site"
import { getProfilePageJsonLd } from "@/lib/structured-data"

function getPerson() {
  const page = getProfilePageJsonLd()["@graph"].find(
    (node) => node["@type"] === "ProfilePage"
  )
  if (!page?.mainEntity) throw new Error("no ProfilePage person")
  return page.mainEntity
}

test("worksFor lists current roles only", () => {
  expect(getPerson().worksFor.map((org) => org.name)).toEqual(["Jobflow GmbH"])
})

test("the person photo is a file this site serves", () => {
  const { image } = getPerson()
  expect(image.startsWith(siteConfig.url)).toBe(true)
  expect(existsSync(`public${new URL(image).pathname}`)).toBe(true)
})
