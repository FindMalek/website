import { runInNewContext } from "node:vm"

import { GET } from "@/app/sw.js/route"
import { expect, test } from "vitest"

async function listenersOn(hostname: string) {
  const events: string[] = []
  runInNewContext(await GET().text(), {
    self: {
      location: { hostname },
      addEventListener: (event: string) => events.push(event),
    },
  })
  return events
}

test("the worker removes itself on the retired host only", async () => {
  const removal = ["install", "activate"]
  expect(await listenersOn("www.malekgarahellal.com")).toEqual(removal)
  expect(await listenersOn("malekgarahellal.com")).toEqual(removal)
  expect(await listenersOn("malek.engineer")).toContain("fetch")
})
