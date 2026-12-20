import "@/styles/globals.css"

import type { Metadata, Viewport } from "next"
import { ChatProvider } from "@/providers/chat-provider"

import { fontMono, fontSans } from "@/config/fonts"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

import { FoldableEasterEgg } from "@/components/app/foldable-easter-egg"
import { HighlightAskAction } from "@/components/app/highlight-ask-action"
import { Analytics } from "@/components/layout/analytics"
import { CHUNK_RECOVERY_SCRIPT } from "@/components/layout/chunk-recovery"
import { LayoutWrapper } from "@/components/layout/layout-wrapper"
import { ServiceWorker } from "@/components/layout/service-worker"
import { TailwindIndicator } from "@/components/layout/tailwind-indicator"
import { Starfield } from "@/components/site/cosmos/starfield"
import { Cursor } from "@/components/site/cursor"
import { Dock } from "@/components/site/dock"
import { REVEAL_SCRIPT } from "@/components/site/reveal"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteNav } from "@/components/site/site-nav"
import { Telemetry } from "@/components/site/telemetry"
import { Toaster } from "@/components/ui/sonner"

const SKIP_LINK =
  "glass sr-only rounded-full px-4 py-2 text-[0.8125rem] font-medium focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]"

interface RootLayoutProps {
  children: React.ReactNode
}

export const viewport: Viewport = {
  width: "device-width",
  height: "device-height",
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0e0e" },
  ],
}

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | Malek Gara-Hellal`,
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  authors: [
    {
      name: siteConfig.author.name,
      url: siteConfig.author.url,
    },
  ],
  creator: "findmalek",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    title: siteConfig.name,
    description: siteConfig.description,
    siteName: siteConfig.name,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
    creator: "@foundmalek",
  },
  icons: {
    icon: "/favicons/favicon.ico",
    shortcut: "/favicons/favicon-16x16.png",
    apple: "/favicons/apple-touch-icon.png",
  },
  manifest: `${siteConfig.url}/site.webmanifest`,
  metadataBase: new URL(siteConfig.url),
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={cn(fontSans.variable, fontMono.variable)}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: CHUNK_RECOVERY_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: REVEAL_SCRIPT }} />
      </head>
      <body
        suppressHydrationWarning
        className="bg-background text-foreground overflow-x-clip font-sans antialiased"
      >
        <div data-skip-links className="print:hidden">
          <a href="#main" className={SKIP_LINK}>
            Skip to content
          </a>
          <a href="#dock" className={SKIP_LINK}>
            Skip to chat and links
          </a>
        </div>
        <LayoutWrapper>
          <ChatProvider>
            <Starfield />
            <SiteNav />
            <div
              data-text-column
              className="relative mx-auto flex min-h-screen w-full max-w-[680px] flex-col px-5 print:max-w-none"
            >
              <main id="main" tabIndex={-1} className="flex-1 outline-none">
                {children}
              </main>
              <SiteFooter />
            </div>
            <div className="print:hidden">
              <Dock />
              <Cursor />
              <Analytics />
              <ServiceWorker />
              <Telemetry />
              <Toaster />
              <TailwindIndicator />
              <HighlightAskAction />
              {/* Device Posture API is Chromium only; a no-op elsewhere. */}
              <FoldableEasterEgg />
            </div>
          </ChatProvider>
        </LayoutWrapper>
      </body>
    </html>
  )
}
