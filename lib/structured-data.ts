import resume from "@/data/resume.json"

import { siteConfig } from "@/config/site"

const PERSON_ID = `${siteConfig.url}/#person`

export const AUTHOR_JSON_LD = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: siteConfig.author.name,
  url: siteConfig.author.url,
}

// "Monastir, Tunisia (Remote, open to relocation)" -> ["Monastir", "Tunisia"]
const [addressLocality, addressCountry] = resume.basics.location
  .replace(/\s*\(.*\)$/, "")
  .split(",")
  .map((part) => part.trim())

export function getProfilePageJsonLd() {
  const person = {
    "@type": "Person",
    "@id": PERSON_ID,
    name: resume.basics.name,
    url: siteConfig.url,
    image: `${siteConfig.url}/author.jpg`,
    description: siteConfig.description,
    jobTitle: resume.basics.headline.split("|")[0].trim(),
    worksFor: resume.sections.experience.items
      .filter((item) => !item.hidden && item.period.endsWith("Present"))
      .map((item) => ({
        "@type": "Organization",
        name: item.company,
        url: item.website.url || undefined,
      })),
    alumniOf: resume.sections.education.items
      .filter((item) => !item.hidden)
      .map((item) => ({
        "@type": "CollegeOrUniversity",
        name: item.school,
        url: item.website.url || undefined,
      })),
    address: { "@type": "PostalAddress", addressLocality, addressCountry },
    sameAs: siteConfig.sameAs,
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteConfig.url}/#website`,
        name: siteConfig.author.name,
        url: siteConfig.url,
      },
      {
        "@type": "ProfilePage",
        url: siteConfig.url,
        name: siteConfig.name,
        isPartOf: { "@id": `${siteConfig.url}/#website` },
        mainEntity: person,
      },
    ],
  }
}

export function getArticleJsonLd({
  href,
  headline,
  description,
  publishedAt,
  updatedAt,
}: {
  href: string
  headline: string
  description: string
  publishedAt?: string
  updatedAt?: string
}) {
  const url = `${siteConfig.url}${href}`
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    url,
    mainEntityOfPage: url,
    image: `${url}/opengraph-image`,
    datePublished: publishedAt,
    dateModified: updatedAt ?? publishedAt,
    author: AUTHOR_JSON_LD,
  }
}
