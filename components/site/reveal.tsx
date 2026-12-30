import { cn } from "@/lib/utils"

interface RevealProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode
  className?: string
  delay?: number
  as?: "div" | "section" | "li"
}

// Content settles in as it scrolls into view: a short rise and fade.
// Server-rendered visible; the inline script in app/layout.tsx (REVEAL_SCRIPT)
// only hides it when JS runs, motion is allowed, the link isn't slow or on
// Save-Data, and IntersectionObserver exists, so no-JS, reduced-motion, slow
// connections and print always see everything as soon as it arrives.
// The first viewport fades in from first paint, so it counts as LCP right
// away; only what starts off screen waits ("reveal-wait") for the observer.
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

export const REVEAL_SCRIPT = `(function(){try{var d=document.documentElement;var c=navigator.connection;if(!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion: reduce)").matches||(c&&(c.saveData||/^(slow-2g|2g|3g)$/.test(c.effectiveType))))return;d.classList.add("js-reveal");var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("is-in");io.unobserve(e.target)}})},{rootMargin:"0px 0px -10% 0px"});var wait=function(el){if(el.classList.contains("is-in"))return;var b=el.getBoundingClientRect();if(b.bottom>0&&b.top<innerHeight&&(b.width||b.height))return;el.classList.add("reveal-wait");io.observe(el)};var scan=function(r){if(r.classList&&r.classList.contains("reveal"))wait(r);if(r.querySelectorAll)r.querySelectorAll(".reveal:not(.is-in)").forEach(wait)};var start=function(){scan(document);new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1)scan(n)})})}).observe(document.body,{childList:true,subtree:true})};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start()}catch(e){document.documentElement.classList.remove("js-reveal")}})()`
