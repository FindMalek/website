// node --test .github/scripts/*.test.mjs
import assert from "node:assert/strict"
import { mkdtempSync, readFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"

import {
  changedRoutes,
  mask,
  output,
  parseState,
  renderComment,
} from "./preview-lib.mjs"

const base = {
  repo: "FindMalek/website",
  pr: 7,
  sha: "0123456789abcdef",
  url: "https://pr-7-website.preview.findmalek.engineer",
  updatedAt: "2026-12-01T21:40:00Z",
}

test("the state survives a round trip, even with --> inside an error", () => {
  const state = { ...base, status: "failed", error: "boom --> <!-- nope -->" }
  assert.deepEqual(parseState(renderComment(state)), state)
})

test("content files map to their href and og image, the rest is counted", () => {
  const files = [
    { filename: "data/projects/14-lodesong.mdx", status: "modified" },
    { filename: "data/blog/post.mdx", status: "added" },
    { filename: "data/work/old.mdx", status: "removed" },
    { filename: "app/archive/page.tsx", status: "modified" },
    { filename: "app/projects/[slug]/page.tsx", status: "modified" },
    { filename: "lib/utils.ts", status: "modified" },
  ]
  const read = (path) =>
    ({
      "data/projects/14-lodesong.mdx":
        '---\nname: "x"\nhref: "/projects/lodesong"\n---',
      "data/blog/post.mdx": "---\nhref: /blog/post\n---",
    })[path]

  assert.deepEqual(changedRoutes(files, read), {
    routes: [
      { path: "/projects/lodesong", og: "/projects/lodesong/opengraph-image" },
      { path: "/blog/post", og: "/blog/post/og" },
      { path: "/archive", og: null },
    ],
    other: 3,
  })
})

test("a failed preview shows the reason and no stale lighthouse table", () => {
  const body = renderComment({
    ...base,
    status: "failed",
    error: "docker build exited 1",
    lighthouse: { status: "skipped", note: "the preview did not deploy" },
  })
  assert.match(body, /❌ Failed/)
  assert.match(body, /docker build exited 1/)
  assert.match(body, /Skipped: the preview did not deploy/)
})

test("the row reads like vercel's, midnight as 12am", () => {
  const body = renderComment({
    ...base,
    status: "ready",
    runUrl: "https://github.com/FindMalek/website/actions/runs/1",
    updatedAt: "2026-12-02T00:05:00.000Z",
  })
  assert.match(
    body,
    /\| ✅ \[Ready\]\(https:\/\/github\.com\/FindMalek\/website\/actions\/runs\/1\) \| \[Preview\]\(https:\/\/pr-7-website\.preview\.findmalek\.engineer\) \| <relative-time datetime="2026-12-02T00:05:00\.000Z">Dec 2, 2026 12:05am UTC<\/relative-time> \|$/m
  )
})

test("secrets from the preview env are masked", () => {
  assert.equal(
    mask("key=sk-live-123456 ok", ["sk-live-123456", "short"]),
    "key=*** ok"
  )
})

test("a newline in an output value can't set another output", () => {
  const file = join(mkdtempSync(join(tmpdir(), "out-")), "output")
  process.env.GITHUB_OUTPUT = file
  output({ paths: "/ /x\nready=true" })
  delete process.env.GITHUB_OUTPUT

  const [first, ...rest] = readFileSync(file, "utf8").trimEnd().split("\n")
  const [, name, eof] = first.match(/^(\w+)<<(\S+)$/)
  assert.equal(name, "paths")
  assert.deepEqual(rest, ["/ /x", "ready=true", eof])
})

test("the comment never links the Dokploy dashboard, even from old state", () => {
  const body = renderComment({
    ...base,
    status: "ready",
    inspectUrl: "https://dokploy.example/dashboard/project/p1",
  })
  assert.doesNotMatch(body, /dashboard/)
})
