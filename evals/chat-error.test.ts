import assert from "node:assert/strict"
import { test } from "node:test"

import { chatErrorMessage } from "../hooks/use-contact-chat"

test("shows the route's error text instead of the raw JSON body", () => {
  assert.equal(
    chatErrorMessage(
      new Error(JSON.stringify({ error: "Too many messages. Try later." }))
    ),
    "Too many messages. Try later."
  )
  assert.equal(
    chatErrorMessage(new Error("Failed to fetch")),
    "Chat hit a snag. Reach me at hi@findmalek.com."
  )
})
