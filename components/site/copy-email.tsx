"use client"

import { useState } from "react"
import { CheckIcon, CopyIcon } from "lucide-react"

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)

  return (
    <span className="flex items-center gap-1.5">
      <a
        href={`mailto:${email}`}
        className="hover:text-foreground transition-colors"
      >
        {email}
      </a>
      <button
        type="button"
        aria-label={copied ? "Copied" : "Copy email"}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email)
            setCopied(true)
            setTimeout(() => setCopied(false), 1600)
          } catch {
            window.location.href = `mailto:${email}`
          }
        }}
        className="text-faint-foreground hover:text-foreground transition-colors"
      >
        {copied ? (
          <CheckIcon className="text-signal size-3.5" />
        ) : (
          <CopyIcon className="size-3.5" />
        )}
      </button>
    </span>
  )
}
