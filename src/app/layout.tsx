import type { Metadata } from "next"
import { Barlow_Condensed, Manrope } from "next/font/google"

import "./globals.css"

const display = Barlow_Condensed({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
})

const sans = Manrope({
  variable: "--font-sans",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Field Index — Who peaked highest",
  description:
    "Cross-sport athlete ranks from open data: sporting peak, current form, and a separate Sports Icon score.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  )
}
