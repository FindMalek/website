import { cn } from "@/lib/utils"

import { CoverFrame, LIFT } from "@/components/site/covers/cover-frame"

const PRICES = [
  { where: "Tunisia", price: "410 DT" },
  { where: "Abroad", price: "120 €" },
]

const LANGUAGES = [
  { code: "fr", label: "FR" },
  { code: "en", label: "EN" },
  { code: "ar", label: "العربية" },
]

// The studio's Medusa bas-relief, dithered from its product photo, with the
// two prices the owner typed and the shop's three languages.
export function CeraghitCover() {
  return (
    <CoverFrame label="medusa · terracotta · Ø 50 cm" field="ceraghit">
      <div
        aria-hidden
        className={cn("absolute left-[60cqw] top-[34%] w-[34cqw]", LIFT)}
      >
        <dl className="border-foreground/15 divide-foreground/15 divide-y border-y font-mono text-[max(2.6cqw,9px)] leading-none">
          {PRICES.map((row) => (
            <div
              key={row.where}
              className="flex items-baseline justify-between py-[1.8cqw]"
            >
              <dt className="text-faint-foreground text-[max(2cqw,9px)]">
                {row.where}
              </dt>
              <dd>{row.price}</dd>
            </div>
          ))}
        </dl>
        <ul className="mt-[3.4cqw] flex gap-[1.2cqw] text-[max(2.1cqw,9px)] leading-none">
          {LANGUAGES.map((lang, i) => (
            <li
              key={lang.code}
              lang={lang.code}
              className={cn(
                "rounded-full border px-[1.6cqw] py-[1cqw]",
                i === 0
                  ? "border-signal/50 bg-signal-soft text-signal-text"
                  : "border-foreground/15 text-muted-foreground"
              )}
            >
              {lang.label}
            </li>
          ))}
        </ul>
      </div>
    </CoverFrame>
  )
}
