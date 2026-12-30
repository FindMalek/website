import type { Metadata } from "next"

import { siteConfig } from "@/config/site"
import {
  signatureHtml,
  signatureText,
  type SignatureVariant,
} from "@/lib/signature"

import { CopySignature } from "@/components/site/copy-signature"
import { Section } from "@/components/site/section"

export const metadata: Metadata = {
  title: "Email signature",
  robots: { index: false },
}

const VARIANTS: { id: SignatureVariant; label: string }[] = [
  { id: "full", label: "New emails" },
  { id: "short", label: "Replies" },
]

const INBOXES = ["bg-white text-[#1f1f1f]", "bg-[#1f1f1f] text-[#e3e3e3]"]

export default function SignaturePage() {
  return (
    <div className="pb-10 pt-32">
      <h1 className="font-display text-[2.75rem] leading-none tracking-[-0.015em]">
        Email signature
      </h1>
      <p className="text-muted-foreground mt-5 max-w-[34rem] text-[1.0625rem] leading-relaxed">
        Copy one, then paste it in Gmail under Settings, General, Signature.
        Signature defaults, just below, sets it for each address.
      </p>
      {VARIANTS.map(({ id, label }) => (
        <Section key={id} id={id} eyebrow={label} className="pb-0">
          <div className="border-line overflow-hidden rounded-xl border">
            {INBOXES.map((inbox) => (
              <div
                key={inbox}
                className={`p-5 ${inbox}`}
                dangerouslySetInnerHTML={{ __html: signatureHtml(id, "") }}
              />
            ))}
          </div>
          <CopySignature
            name={id}
            html={signatureHtml(id, siteConfig.author.url)}
            text={signatureText(id)}
          />
        </Section>
      ))}
    </div>
  )
}
