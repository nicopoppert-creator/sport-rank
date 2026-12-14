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
  title: "Feldindex — Sportler-Ranking",
  description:
    "Rangliste aller Sportler mit einem Gesamtscore von 1–100 aus dem Durchschnitt ihrer Fähigkeiten und Erfolge.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="de"
      className={`${display.variable} ${sans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  )
}
