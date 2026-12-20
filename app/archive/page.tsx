import type { Metadata } from "next"
import { allProjects } from "content-collections"

import { ARCHIVE } from "@/config/archive"
import { siteConfig } from "@/config/site"

import { ArchiveList, type ArchiveRow } from "@/components/site/archive-list"
import { Link } from "@/components/site/link"
import { Reveal } from "@/components/site/reveal"

export const metadata: Metadata = {
  title: "Archive",
  description:
    "Experiments, old products and things I stopped building. Kept because they're how I learned.",
  alternates: { canonical: `${siteConfig.url}/archive` },
}

export default function ArchivePage() {
  const rows: ArchiveRow[] = ARCHIVE.flatMap((entry) => {
    const project = allProjects.find((p) => p.name === entry.name)
    if (!project) {
      throw new Error(`config/archive.ts: no project named "${entry.name}"`)
    }
    return [
      {
        ...entry,
        href: project.href,
        image: project.image,
      },
    ]
  })

  const groups = new Map<string, ArchiveRow[]>()
  for (const row of rows) {
    const key = row.year ? String(row.year) : "Earlier"
    groups.set(key, [...(groups.get(key) ?? []), row])
  }

  return (
    <div className="pb-10 pt-32">
      <Reveal>
        <p className="eyebrow">Archive</p>
        <h1 className="font-display mt-3 text-[2.75rem] leading-none tracking-[-0.015em]">
          Everything else
        </h1>
        <p className="text-muted-foreground mt-5 max-w-[34rem] text-[1.0625rem] leading-relaxed">
          Experiments, old products and things I stopped. None of these get a
          demo anymore; they&apos;re here because they&apos;re how I learned.
          The work I&apos;d point you to first is on the{" "}
          <Link href="/#work" className="link-underline text-foreground">
            homepage
          </Link>
          .
        </p>
      </Reveal>

      <ArchiveList groups={[...groups.entries()]} />
    </div>
  )
}
