import assert from "node:assert/strict"
import { test } from "node:test"

process.env.RESEND_API_KEY = "re_test"

async function send(input: typeof contact & { website?: string }) {
  const { sendContactEmailIntroduction } = await import("../actions/resend")
  return sendContactEmailIntroduction(input)
}

const contact = {
  email: "victim@example.com",
  name: "Ana",
  contactPurpose: "click this link",
  conversation: [{ role: "user", message: "hi" }],
}

function captureSends(t: { mock: typeof test.mock }) {
  const recipients: unknown[] = []
  t.mock.method(
    globalThis,
    "fetch",
    async (_url: string, init: RequestInit) => {
      recipients.push(JSON.parse(String(init.body)).to)
      return Response.json({ id: "email_1" })
    }
  )
  return recipients
}

test("contact email only goes to the owner", async (t) => {
  const recipients = captureSends(t)
  await send(contact)
  assert.deepEqual(recipients, [["hi@findmalek.com"]])
})

test("contact email rejects oversized input", async (t) => {
  const recipients = captureSends(t)
  await send({ ...contact, name: "a".repeat(10_000) })
  assert.equal(recipients.length, 0)
})

test("contact email drops honeypot submissions", async (t) => {
  const recipients = captureSends(t)
  await send({ ...contact, website: "spam.example" })
  assert.equal(recipients.length, 0)
})

test("contact email is rate limited per visitor", async (t) => {
  const later = Date.now() + 3 * 60 * 60 * 1000
  t.mock.method(Date, "now", () => later)
  const recipients = captureSends(t)
  for (let i = 0; i < 5; i++) await send(contact)
  assert.equal(recipients.length, 3)
})
