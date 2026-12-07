"use client"

import dynamic from "next/dynamic"

// Every case study shares one route, so static imports would ship every demo to every page.
export const CaseVideo = dynamic(() =>
  import("./interactive/case-video").then((m) => m.CaseVideo)
)
export const CheckoutSimulator = dynamic(() =>
  import("./interactive/ceraghit/checkout-simulator").then(
    (m) => m.CheckoutSimulator
  )
)
export const OrderJourney = dynamic(() =>
  import("./interactive/ceraghit/order-journey").then((m) => m.OrderJourney)
)
export const Compare = dynamic(() =>
  import("./interactive/compare").then((m) => m.Compare)
)
export const EvalPlayground = dynamic(() =>
  import("./interactive/eval-playground").then((m) => m.EvalPlayground)
)
export const Gallery = dynamic(() =>
  import("./interactive/gallery").then((m) => m.Gallery)
)
export const GuessTerminal = dynamic(() =>
  import("./interactive/guess-terminal").then((m) => m.GuessTerminal)
)
export const GateLab = dynamic(() =>
  import("./interactive/guesswork/gate-lab").then((m) => m.GateLab)
)
export const ProviderSwitch = dynamic(() =>
  import("./interactive/guesswork/provider-switch").then(
    (m) => m.ProviderSwitch
  )
)
export const LiveEmbed = dynamic(() =>
  import("./interactive/live-embed").then((m) => m.LiveEmbed)
)
export const LocationRace = dynamic(() =>
  import("./interactive/location-race").then((m) => m.LocationRace)
)
export const ShotSwitch = dynamic(() =>
  import("./interactive/shot-switch").then((m) => m.ShotSwitch)
)
export const TraceExplorer = dynamic(() =>
  import("./interactive/trace-explorer").then((m) => m.TraceExplorer)
)
export const LodesongPrecache = dynamic(() =>
  import("./interactive/lodesong/precache-demo").then((m) => m.LodesongPrecache)
)
export const LodesongScroll = dynamic(() =>
  import("./interactive/lodesong/scroll-demo").then((m) => m.LodesongScroll)
)
export const LodesongSearch = dynamic(() =>
  import("./interactive/lodesong/search-demo").then((m) => m.LodesongSearch)
)
export const OrderToTelegram = dynamic(() =>
  import("./interactive/dukkani/order-to-telegram").then(
    (m) => m.OrderToTelegram
  )
)
export const PreviewStack = dynamic(() =>
  import("./interactive/dukkani/preview-stack").then((m) => m.PreviewStack)
)
export const ServiceMap = dynamic(() =>
  import("./interactive/homelab/service-map").then((m) => m.ServiceMap)
)
