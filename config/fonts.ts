import { Geist, Geist_Mono } from "next/font/google"

export const fontSans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
})

// Mono only shows up below the fold (code, chips), so it doesn't take
// bandwidth from the first paint.
export const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  preload: false,
})

export const fontHeading = fontSans
