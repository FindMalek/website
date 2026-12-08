import { cn } from "@/lib/utils"

import { CoverFrame, LIFT } from "@/components/site/covers/cover-frame"

// A product from the public demo store (its photo is dithered by the
// dukkani field into the tile), and the Telegram message the bot sends
// when someone orders it.
export function DukkaniCover() {
  return (
    <CoverFrame label="storefront → telegram" field="dukkani">
      <div aria-hidden>
        <div className="border-foreground/20 absolute left-[6cqw] top-[20%] size-[22cqw] rounded-[1.6cqw] border" />
        <p className="absolute left-[6cqw] top-[calc(20%+24cqw)] text-[max(2.2cqw,9px)] leading-tight">
          Demo Plant Pot
        </p>
        <span className="bg-signal text-background absolute left-[6cqw] top-[80%] rounded-[1.4cqw] px-[2.4cqw] py-[1.5cqw] text-[max(2.2cqw,9px)] font-medium leading-none">
          Place order
        </span>
        <div
          className={cn(
            "bg-background border-foreground/10 absolute left-[46cqw] top-[24%] w-[48cqw] rounded-[2.2cqw] rounded-bl-[0.6cqw] border px-[3cqw] py-[2.6cqw] text-[max(2.4cqw,9px)] leading-[1.45] shadow-[0_24px_48px_-24px_rgb(0_0_0/0.55)]",
            LIFT
          )}
        >
          <p className="text-faint-foreground mb-[1cqw] font-mono text-[max(1.8cqw,9px)] leading-none">
            telegram · demo order
          </p>
          <p className="font-semibold">New Order #DEM-k3p9x2qa</p>
          <p className="mt-[1cqw]">
            <b>Store:</b> Demo Store
            <br />
            <b>Customer:</b> Amel
            <br />
            <b>Items:</b> Demo Plant Pot (x1)
            <br />
            <b>Total:</b> 18.99
          </p>
          <p className="bg-foreground/[0.07] mt-[1.8cqw] rounded-[1.2cqw] py-[1.2cqw] text-center text-[max(2.1cqw,9px)] leading-none">
            Contact Customer
          </p>
        </div>
      </div>
    </CoverFrame>
  )
}
