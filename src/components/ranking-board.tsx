"use client"

import { useDeferredValue, useMemo, useState } from "react"
import { ChevronDown, Search, Sparkles, Trophy } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
  SKILL_KEYS,
  SKILL_LABELS,
  TIER_LABELS,
  type SkillKey,
  overallScore,
  rankAthletes,
  uniqueSports,
  athletes as allAthletes,
} from "@/lib/athletes"
import { cn } from "cn"

type SortKey = "overall" | SkillKey

function scoreColor(score: number): string {
  if (score >= 90) return "text-emerald-700"
  if (score >= 80) return "text-teal-700"
  if (score >= 70) return "text-stone-700"
  return "text-stone-500"
}

function barColor(score: number): string {
  if (score >= 90) return "bg-emerald-600"
  if (score >= 80) return "bg-teal-600"
  if (score >= 70) return "bg-stone-500"
  return "bg-stone-400"
}

export function RankingBoard() {
  const [query, setQuery] = useState("")
  const [sport, setSport] = useState<string>("all")
  const [sortBy, setSortBy] = useState<SortKey>("overall")
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const deferredQuery = useDeferredValue(query)

  const sports = useMemo(() => uniqueSports(allAthletes), [])

  const ranked = useMemo(() => {
    const filtered = allAthletes.filter((athlete) => {
      const matchesSport = sport === "all" || athlete.sport === sport
      const haystack =
        `${athlete.name} ${athlete.sport} ${athlete.country} ${athlete.club ?? ""}`.toLowerCase()
      const matchesQuery =
        deferredQuery.trim().length === 0 ||
        haystack.includes(deferredQuery.trim().toLowerCase())
      return matchesSport && matchesQuery
    })
    return rankAthletes(filtered, sortBy)
  }, [deferredQuery, sport, sortBy])

  const topScore = ranked[0]?.score ?? 0

  return (
    <section id="ranking" className="mx-auto w-full max-w-5xl px-4 pb-20 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-display text-sm tracking-[0.2em] text-emerald-800 uppercase">
            Full ranking
          </p>
          <h2 className="font-display mt-1 text-3xl tracking-tight text-stone-900 sm:text-4xl">
            Every athlete. One index.
          </h2>
          <p className="mt-2 max-w-xl text-stone-600">
            Field Index averages technique, athleticism, mentality, achievements,
            consistency, and influence into a score from 1–100. Scores are
            illustrative sample ratings for this demo.
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-stone-500">
          <Trophy className="size-4 text-emerald-700" />
          <span>
            {ranked.length} athletes
            {ranked.length > 0 ? ` · Top ${topScore}` : ""}
          </span>
        </div>
      </div>

      <div className="sticky top-0 z-20 -mx-4 border-y border-stone-200/80 bg-[#f3f6f1]/95 px-4 py-3 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:px-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-400" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, sport, country, or club…"
              className="h-11 border-stone-300 bg-white/90 pl-10"
              aria-label="Search athletes"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 lg:w-[420px]">
            <Select value={sport} onValueChange={(value) => setSport(value ?? "all")}>
              <SelectTrigger className="h-11 w-full border-stone-300 bg-white/90">
                <SelectValue placeholder="Sport" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All sports</SelectItem>
                {sports.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={sortBy}
              onValueChange={(value) => setSortBy((value as SortKey) ?? "overall")}
            >
              <SelectTrigger className="h-11 w-full border-stone-300 bg-white/90">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="overall">Overall score</SelectItem>
                {SKILL_KEYS.map((key) => (
                  <SelectItem key={key} value={key}>
                    {SKILL_LABELS[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {ranked.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white/60 px-6 py-16 text-center">
            <p className="font-display text-xl text-stone-800">No matches</p>
            <p className="mt-2 text-stone-500">
              Adjust search or sport to find athletes.
            </p>
            <Button
              variant="outline"
              className="mt-6"
              onClick={() => {
                setQuery("")
                setSport("all")
              }}
            >
              Reset filters
            </Button>
          </div>
        ) : (
          ranked.map((athlete, index) => {
            const isOpen = expandedId === athlete.id
            const total = overallScore(athlete.skills)
            const displayScore =
              sortBy === "overall" ? total : athlete.skills[sortBy]

            return (
              <article
                key={athlete.id}
                className={cn(
                  "ranking-row overflow-hidden rounded-2xl border border-stone-200/90 bg-white/80 shadow-[0_1px_0_rgba(28,45,34,0.04)] transition-[transform,box-shadow,background-color] duration-300",
                  isOpen &&
                    "border-emerald-700/25 bg-white shadow-[0_12px_40px_-24px_rgba(6,78,59,0.45)]",
                  index < 3 && !isOpen && "ring-1 ring-emerald-800/10"
                )}
                style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
              >
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-4 py-4 text-left sm:gap-5 sm:px-5"
                  onClick={() => setExpandedId(isOpen ? null : athlete.id)}
                  aria-expanded={isOpen}
                >
                  <div
                    className={cn(
                      "font-display flex size-11 shrink-0 items-center justify-center rounded-xl text-lg tabular-nums sm:size-12 sm:text-xl",
                      athlete.rank === 1 && "bg-emerald-800 text-emerald-50",
                      athlete.rank === 2 && "bg-teal-700 text-teal-50",
                      athlete.rank === 3 && "bg-stone-700 text-stone-50",
                      athlete.rank > 3 && "bg-stone-100 text-stone-700"
                    )}
                  >
                    {athlete.rank}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-display text-lg tracking-tight text-stone-900 sm:text-xl">
                        {athlete.name}
                      </h3>
                      <Badge
                        variant="secondary"
                        className="border-0 bg-emerald-50 text-emerald-900"
                      >
                        {athlete.sport}
                      </Badge>
                      {athlete.rank <= 3 ? (
                        <Badge className="border-0 bg-stone-900 text-stone-50">
                          Top {athlete.rank}
                        </Badge>
                      ) : null}
                    </div>
                    <p className="mt-1 truncate text-sm text-stone-500">
                      {athlete.country}
                      {athlete.club ? ` · ${athlete.club}` : ""}
                      {" · "}
                      {TIER_LABELS[athlete.tier]}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="text-right">
                      <p
                        className={cn(
                          "font-display text-2xl leading-none tabular-nums sm:text-3xl",
                          scoreColor(displayScore)
                        )}
                      >
                        {displayScore}
                      </p>
                      <p className="mt-1 text-[11px] tracking-wide text-stone-400 uppercase">
                        {sortBy === "overall" ? "Index" : SKILL_LABELS[sortBy]}
                      </p>
                    </div>
                    <ChevronDown
                      className={cn(
                        "size-5 text-stone-400 transition-transform duration-300",
                        isOpen && "rotate-180 text-emerald-800"
                      )}
                    />
                  </div>
                </button>

                <div
                  className={cn(
                    "grid transition-[grid-template-rows] duration-300 ease-out",
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  )}
                >
                  <div className="overflow-hidden">
                    <Separator />
                    <div className="space-y-4 px-4 py-5 sm:px-5">
                      <div className="flex flex-wrap items-center gap-2 text-sm text-stone-600">
                        <Sparkles className="size-4 text-emerald-700" />
                        Overall index {total}/100 · average of six rating fields
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {SKILL_KEYS.map((key) => {
                          const value = athlete.skills[key]
                          return (
                            <div
                              key={key}
                              className="rounded-xl bg-stone-50 px-3 py-3"
                            >
                              <div className="mb-2 flex items-center justify-between text-sm">
                                <span className="font-medium text-stone-700">
                                  {SKILL_LABELS[key]}
                                </span>
                                <span
                                  className={cn(
                                    "font-display tabular-nums",
                                    scoreColor(value)
                                  )}
                                >
                                  {value}
                                </span>
                              </div>
                              <div className="h-1.5 overflow-hidden rounded-full bg-stone-200">
                                <div
                                  className={cn(
                                    "h-full rounded-full transition-[width] duration-700 ease-out",
                                    barColor(value)
                                  )}
                                  style={{ width: isOpen ? `${value}%` : "0%" }}
                                />
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            )
          })
        )}
      </div>
    </section>
  )
}
