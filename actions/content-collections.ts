import { defineCollection, defineConfig } from "@content-collections/core"
import { compileMDX } from "@content-collections/mdx"
import rehypeShiki from "@shikijs/rehype"
import type { Nodes, Root } from "mdast"
import remarkGfm from "remark-gfm"
import { z } from "zod"

// content-collections requires a genuine StandardSchema-compliant schema
// passed directly (no `.shape`, no function wrapper). config/schemas.ts's
// workSchema/projectSchema are built on the zod/v3 compat import (kept for
// react-hook-form + AI SDK tool inputSchema compatibility elsewhere), which
// does not implement the Standard Schema spec, so these are separate,
// content-collections-only schemas mirroring the same shape.
const workFrontmatterSchema = z.object({
  content: z.string(),
  id: z.number(),
  logo: z.string(),
  logoClassName: z.string().optional(),
  company: z.string().min(1),
  position: z.string().min(1),
  overview: z.string().min(1),
  // One line for the home page ledger, written to fit; overview stays the
  // case study lead.
  summary: z.string().min(1).max(100),
  type: z.enum(["full-time", "part-time", "freelance"]),
  startDate: z.string(),
  endDate: z.string(),
  place: z.string().min(1),
  location: z.string().optional(),
  country: z.string().min(1),
  link: z.url().optional(),
  href: z.string(),
  skills: z.array(z.string()).optional(),
  publishedAt: z.iso.date(),
  updatedAt: z.iso.date(),
  headline: z.string().optional(),
  eyebrow: z.string().optional(),
  role: z.string().optional(),
  timeline: z.string().optional(),
  platform: z.string().optional(),
  chips: z.array(z.string()).optional(),
})

const projectFrontmatterSchema = z.object({
  content: z.string(),
  id: z.number(),
  image: z.string(),
  name: z.string().min(1),
  overview: z.string().min(1),
  status: z.enum(["published", "wip", "on-hold", "draft"]),
  link: z.url().optional(),
  href: z.string(),
  tags: z.array(z.string()).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  publishedAt: z.iso.date(),
  updatedAt: z.iso.date(),
  headline: z.string().optional(),
  eyebrow: z.string().optional(),
  role: z.string().optional(),
  timeline: z.string().optional(),
  platform: z.string().optional(),
  chips: z.array(z.string()).optional(),
})

const postFrontmatterSchema = z.object({
  content: z.string(),
  title: z.string().min(1),
  href: z.string().regex(/^\/blog\/[a-z0-9-]+$/),
  excerpt: z.string().min(1),
  publishedAt: z.iso.date(),
  updatedAt: z.iso.date().optional(),
  tags: z.array(z.string()).optional(),
  status: z.enum(["draft", "published"]),
  image: z.string().startsWith("/").optional(),
  imageAlt: z.string().min(1).optional(),
})

const WORDS_PER_MINUTE = 220

// One set of MDX options for blog posts, work and project case studies, so a
// GFM table or a code block renders the same wherever the markdown lives.
const MDX_OPTIONS = {
  remarkPlugins: [remarkGfm],
  rehypePlugins: [
    [
      rehypeShiki,
      {
        themes: { light: "github-light", dark: "github-dark" },
        // Both themes ship as CSS variables; styles/globals.css picks one
        // per `.dark`, so code blocks follow the site theme toggle.
        defaultColor: false,
      },
    ],
  ],
} satisfies Parameters<typeof compileMDX>[2]

// The case study header already renders the page's h1, so a `# ` line in the
// body would be a second one. Fails the build instead of shipping it.
function remarkNoH1() {
  return (
    tree: Root,
    file: {
      fail(reason: string, options: { place?: Nodes["position"] }): never
    }
  ) => {
    const walk = (node: Nodes) => {
      if (node.type === "heading" && node.depth === 1) {
        file.fail("Use ## in case studies, the page header is the h1", {
          place: node.position,
        })
      }
      if ("children" in node) node.children.forEach(walk)
    }
    walk(tree)
  }
}

const CASE_MDX_OPTIONS = {
  ...MDX_OPTIONS,
  remarkPlugins: [...MDX_OPTIONS.remarkPlugins, remarkNoH1],
} satisfies Parameters<typeof compileMDX>[2]

// TODO(#66): New work entries (Sonaraem, The Fund) are intentionally not
// added here yet. Every field in workFrontmatterSchema below is required
// (company, position, overview, type, startDate, endDate, place, href), and
// `overview`/`position` render directly on the public timeline, so a stub
// entry with placeholder copy would ship fabricated-looking text to
// visitors. Add new `../data/work/*.mdx` files once real company details,
// dates, title, and a genuine overview are available - see
// data/resume.json's metadata.notes and github.com/findmalek/website/issues/66
// for the full list of what's still missing (Sonaraem, The Fund, Kenny).
const work = defineCollection({
  name: "work",
  directory: "../data/work",
  include: "**/*.mdx",
  schema: workFrontmatterSchema,
  transform: async (document, context) => {
    const html = await compileMDX(context, document, CASE_MDX_OPTIONS)
    return {
      ...document,
      html,
    }
  },
})

const projects = defineCollection({
  name: "projects",
  directory: "../data/projects",
  include: "**/*.mdx",
  schema: projectFrontmatterSchema,
  transform: async (document, context) => {
    const html = await compileMDX(context, document, CASE_MDX_OPTIONS)
    return {
      ...document,
      html,
    }
  },
})

const posts = defineCollection({
  name: "posts",
  directory: "../data/blog",
  include: "**/*.mdx",
  schema: postFrontmatterSchema,
  transform: async (document, context) => {
    const html = await compileMDX(context, document, MDX_OPTIONS)
    const wordCount = document.content.split(/\s+/).filter(Boolean).length
    return {
      ...document,
      html,
      slug: document.href.replace("/blog/", ""),
      readingTimeMinutes: Math.max(1, Math.round(wordCount / WORDS_PER_MINUTE)),
    }
  },
})

export default defineConfig({
  content: [work, projects, posts],
})
