import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"

function read(path: string) {
  return readFileSync(path, "utf8")
}

test("every homepage anchor the chatbot cites exists on the homepage", () => {
  const cited = [
    ...read("lib/chatbot-context.ts").matchAll(/\/#([\w-]+)/g),
  ].map((match) => match[1])
  assert.ok(cited.length > 0)

  const sections = [
    ...read("app/page.tsx").matchAll(/from "@\/components\/site\/([\w/-]+)"/g),
  ].map((match) => read(`components/site/${match[1]}.tsx`))
  const ids = new Set(
    sections.flatMap((source) =>
      [...source.matchAll(/\bid="([\w-]+)"/g)].map((match) => match[1])
    )
  )

  for (const anchor of cited) {
    assert.ok(
      ids.has(anchor),
      `chatbot cites /#${anchor} but no section has it`
    )
  }
})
