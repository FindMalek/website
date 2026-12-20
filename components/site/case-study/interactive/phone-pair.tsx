import Image from "next/image"

interface Screen {
  src: string
  alt: string
  title: string
  caption: string
}

// Two phone screenshots side by side, each with a short title and caption.
// Used for the same screen in two states, or two screens in a row.
export function PhonePair({
  label,
  screens,
}: {
  label?: string
  screens: [Screen, Screen]
}) {
  return (
    <figure className="not-prose my-10">
      {label && <p className="eyebrow mb-3 px-1">{label}</p>}
      <div className="relative overflow-hidden rounded-[22px] p-3 sm:p-6">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,var(--signal-soft),transparent_60%),linear-gradient(to_bottom,color-mix(in_oklch,var(--foreground)_6%,transparent),color-mix(in_oklch,var(--foreground)_2%,transparent))]"
        />
        <div className="relative grid grid-cols-2 gap-3 sm:gap-6">
          {screens.map((screen) => (
            <div key={screen.src} className="flex flex-col">
              <div className="ring-foreground/10 bg-background relative mx-auto aspect-[390/844] w-full max-w-[16rem] overflow-hidden rounded-[18px] shadow-[0_18px_40px_-24px_rgb(0_0_0/0.45)] ring-1 sm:rounded-[26px]">
                <Image
                  src={screen.src}
                  alt={screen.alt}
                  fill
                  sizes="(min-width: 680px) 256px, 45vw"
                  className="object-cover object-top"
                />
              </div>
              <div className="mx-auto mt-3 w-full max-w-[16rem] px-0.5">
                <p className="text-[0.8125rem] font-medium leading-snug">
                  {screen.title}
                </p>
                <p className="text-muted-foreground mt-0.5 text-[0.75rem] leading-snug">
                  {screen.caption}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </figure>
  )
}
