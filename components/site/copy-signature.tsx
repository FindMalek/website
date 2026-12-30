"use client"

import { toast } from "sonner"

interface CopySignatureProps {
  html: string
  text: string
  name: string
}

const BUTTON =
  "border-line hover:bg-accent h-10 rounded-full border px-4 text-[0.8125rem] font-medium transition-colors"

export function CopySignature({ html, text, name }: CopySignatureProps) {
  const copy = async (write: () => Promise<void>, done: string) => {
    try {
      await write()
      toast.success(done)
    } catch {
      toast.error("Your browser blocked the copy. Allow clipboard access.")
    }
  }

  const copySignature = () =>
    navigator.clipboard.write([
      new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([text], { type: "text/plain" }),
      }),
    ])

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <button
        type="button"
        aria-label={`Copy ${name} signature`}
        onClick={() => copy(copySignature, "Signature copied")}
        className={BUTTON}
      >
        Copy signature
      </button>
      <button
        type="button"
        aria-label={`Copy ${name} signature HTML`}
        onClick={() =>
          copy(() => navigator.clipboard.writeText(html), "HTML copied")
        }
        className={BUTTON}
      >
        Copy HTML
      </button>
    </div>
  )
}
