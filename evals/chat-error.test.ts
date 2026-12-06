import assert from "node:assert/strict"
import { test } from "node:test"

import { CHAT_ERROR_FALLBACK, chatErrorMessage } from "../lib/chat-error"

test("shows the sentence from a JSON error body", () => {
  const error = new Error(
    JSON.stringify({
      error: "Chat is taking a break. Reach me at hi@findmalek.com.",
    })
  )
  assert.equal(
    chatErrorMessage(error),
    "Chat is taking a break. Reach me at hi@findmalek.com."
  )
})

test("falls back to a plain line for bodies that are not our JSON", () => {
  for (const message of [
    "<html><body>502 Bad Gateway</body></html>",
    "Failed to fetch",
    JSON.stringify({ message: "nope" }),
    JSON.stringify({ error: "" }),
    JSON.stringify({ error: "x".repeat(500) }),
  ]) {
    assert.equal(chatErrorMessage(new Error(message)), CHAT_ERROR_FALLBACK)
  }
})
