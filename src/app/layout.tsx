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
  title: "Field Index — Athlete Ranking",
  description:
    "Rank athletes with an overall score from 1–100 based on the average of skills, achievements, and consistency.",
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
