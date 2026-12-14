import Link from "next/link"

import { RankingBoard } from "@/components/ranking-board"
import { athletes, dataBundle, formatGeneratedAt } from "@/lib/athletes"

const athleteCount = athletes.length
const avgIndex = Math.round(
  athletes.reduce((sum, athlete) => sum + athlete.score, 0) / athletes.length
)

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <header className="relative isolate min-h-[100svh] overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(145deg,#0b3d2a_0%,#14532d_38%,#0f766e_72%,#134e4a_100%)]"
        />
        <div
          aria-hidden
          className="field-grid absolute inset-0 opacity-40 mix-blend-soft-light"
        />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-2/5 bg-[radial-gradient(ellipse_at_bottom,rgba(255,255,255,0.18),transparent_60%)]"
        />
        <div
          aria-hidden
          className="absolute top-[18%] right-[-8%] h-[42vmin] w-[42vmin] rounded-full border border-white/15"
        />
        <div
          aria-hidden
          className="absolute top-[28%] right-[6%] h-[22vmin] w-[22vmin] rounded-full border border-white/10"
        />
        <div
          aria-hidden
          className="absolute bottom-[12%] left-[-6%] h-[28vmin] w-[70vmin] rotate-[-8deg] rounded-[999px] border border-white/10"
        />

        <nav className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
          <p className="font-display brand-mark text-2xl tracking-[0.08em] text-emerald-50 uppercase">
            Field Index
          </p>
          <div className="flex items-center gap-4 text-sm font-medium text-emerald-50/85">
            <Link href="#sources" className="transition-colors hover:text-white">
              Sources
            </Link>
            <Link href="#ranking" className="transition-colors hover:text-white">
              Jump to ranking
            </Link>
          </div>
        </nav>

        <div className="relative z-10 mx-auto flex min-h-[calc(100svh-72px)] w-full max-w-5xl flex-col justify-end px-4 pb-16 sm:px-6 sm:pb-20">
          <p className="hero-copy font-display text-6xl leading-[0.9] tracking-tight text-white sm:text-8xl md:text-9xl">
            Field Index
          </p>
          <p className="hero-copy-delay mt-5 max-w-xl text-lg text-emerald-50/90 sm:text-xl">
            Cross-sport athlete ranking on a 1–100 scale, built from open data —
            Wikidata, Wikipedia pageviews, ATP, and F1 standings.
          </p>
          <div className="hero-cta mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="#ranking"
              className="inline-flex h-12 items-center justify-center rounded-full bg-white px-6 text-sm font-medium text-emerald-950 transition-colors hover:bg-emerald-50"
            >
              Open ranking
            </Link>
            <p className="text-sm text-emerald-100/80">
              {athleteCount} athletes · avg index {avgIndex} · updated{" "}
              {formatGeneratedAt(dataBundle.generatedAt)}
            </p>
          </div>
        </div>
      </header>

      <div className="relative z-10 -mt-8 rounded-t-[2rem] bg-transparent pt-10">
        <RankingBoard />
      </div>

      <footer className="mt-auto border-t border-stone-200/80 px-4 py-8 text-center text-sm text-stone-500 sm:px-6">
        Field Index averages six open-data dimensions. Refresh metrics with{" "}
        <code className="rounded bg-stone-100 px-1.5 py-0.5 text-stone-700">
          npm run fetch-data
        </code>
        .
      </footer>
    </main>
  )
}
