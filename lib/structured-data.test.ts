import assert from "node:assert/strict"
import { test } from "node:test"

import resume from "@/data/resume.json"

import { getProfilePageJsonLd } from "./structured-data"

test("worksFor lists every visible role without an end date", () => {
  const person = getProfilePageJsonLd()["@graph"].find(
    (node) => node["@type"] === "ProfilePage"
  )?.mainEntity
  assert.ok(person)

  const current = resume.sections.experience.items
    .filter((item) => !item.hidden && !/\d{4}$/.test(item.period))
    .map((item) => item.company)
  assert.ok(current.length > 0)
  assert.deepEqual(
    person.worksFor.map((org) => org.name),
    current
  )
})
