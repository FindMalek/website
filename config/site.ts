import { SiteConfig } from "@/types"

export const TIMEZONE = "Africa/Tunis"

export const siteConfig: SiteConfig = {
  name: "Malek Gara-Hellal — Senior Full-Stack Engineer, AI Products",
  description:
    "Malek Gara-Hellal is a senior full-stack engineer in Tunisia building AI products: LLM pipelines with evals at Jobflow, and products like Ceraghit, lodesong and Ritorno. Explore his work, case studies and writing.",
  url: "https://www.malekgarahellal.com",
  images: {
    // Rendered by app/opengraph-image.tsx.
    default: "https://www.malekgarahellal.com/opengraph-image",
    notFound: "https://www.malekgarahellal.com/not-found.png",
    logo: "https://www.malekgarahellal.com/about/author.png",
  },
  links: {
    twitter: "https://go.findmalek.com/x",
    github: "https://go.findmalek.com/gh",
    facebook: "https://go.findmalek.com/fb",
    instagram: "https://go.findmalek.com/ig",
    linkedin: "https://go.findmalek.com/li",
    spotify: "https://go.findmalek.com/sp",
    resume: "https://go.findmalek.com/cv",
  },
  // Where the go.findmalek.com links above resolve; structured data wants the
  // final profile URLs, not redirects.
  sameAs: [
    "https://github.com/FindMalek",
    "https://www.linkedin.com/in/findmalek/",
    "https://x.com/foundmalek",
  ],
  author: {
    name: "Malek Gara-Hellal",
    url: "https://www.malekgarahellal.com",
    email: "hi@findmalek.com",
    github: "https://go.findmalek.com/gh",
  },
  keywords: [
    "Senior Full-Stack Engineer",
    "AI Engineer",
    "LLM Systems",
    "RAG",
    "AI Evals",
    "TypeScript",
    "Next.js",
    "React",
    "PostgreSQL",
    "Open Source",
    "Remote",
    "Tunisia",
  ],
}

export const notFoundMetadata = () => {
  return {
    title: "Page not found",
    description: "Page not found",
    openGraph: {
      title: `${siteConfig.name} | Page not found`,
      description: "Page not found",
      images: [
        {
          url: siteConfig.images.notFound,
          alt: siteConfig.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${siteConfig.name} | Page not found`,
      description: "Page not found",
      images: [siteConfig.images.notFound],
      creator: "@foundmalek",
    },
  }
}
