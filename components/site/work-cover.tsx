import type { SelectedWork } from "@/config/selected-work"

import { CeraghitCover } from "@/components/site/covers/ceraghit-cover"
import { DukkaniCover } from "@/components/site/covers/dukkani-cover"
import { GuessworkCover } from "@/components/site/covers/guesswork-cover"
import { JobflowCover } from "@/components/site/covers/jobflow-cover"
import { LodesongCover } from "@/components/site/covers/lodesong-cover"
import { RitornoCover } from "@/components/site/covers/ritorno-cover"

export function WorkCover({
  cover,
  priority = false,
}: {
  cover: SelectedWork["cover"]
  priority?: boolean
}) {
  switch (cover) {
    case "jobflow":
      return <JobflowCover priority={priority} />
    case "ceraghit":
      return <CeraghitCover />
    case "lodesong":
      return <LodesongCover />
    case "ritorno":
      return <RitornoCover />
    case "guesswork":
      return <GuessworkCover />
    case "dukkani":
      return <DukkaniCover />
  }
}
