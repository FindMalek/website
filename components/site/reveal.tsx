import { cn } from "@/lib/utils"

interface RevealProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode
  className?: string
  delay?: number
  as?: "div" | "section" | "li"
}

// Content settles in as it scrolls into view: a short rise out of a blur.
// Server-rendered visible; the inline script in app/layout.tsx (REVEAL_SCRIPT)
// only animates it when JS runs, motion is allowed and IntersectionObserver
// exists, so no-JS, reduced-motion and print always see everything. Content
// in the first viewport fades in with a CSS animation from first paint, so it
// counts as LCP right away; only what starts off screen is held back
// ("reveal-wait") until it scrolls in.
export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div",
  ...rest
}: RevealProps) {
  return (
    <Tag
      {...rest}
      suppressHydrationWarning
      className={cn("reveal", className)}
      style={
        delay
          ? ({ "--reveal-delay": `${delay}s` } as React.CSSProperties)
          : undefined
      }
    >
      {children}
    </Tag>
  )
}

export const REVEAL_SCRIPT = `(function(){try{var d=document.documentElement;if(!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.classList.add("js-reveal");var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("is-in");io.unobserve(e.target)}})},{rootMargin:"0px 0px -10% 0px"});var wait=function(el){if(el.classList.contains("is-in"))return;var b=el.getBoundingClientRect();if(b.bottom>0&&b.top<innerHeight&&(b.width||b.height))return;el.classList.add("reveal-wait");io.observe(el)};var scan=function(r){if(r.classList&&r.classList.contains("reveal"))wait(r);if(r.querySelectorAll)r.querySelectorAll(".reveal:not(.is-in)").forEach(wait)};var start=function(){scan(document);new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1)scan(n)})})}).observe(document.body,{childList:true,subtree:true})};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start()}catch(e){document.documentElement.classList.remove("js-reveal")}})()`
