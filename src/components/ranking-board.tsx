"use client"

import { useDeferredValue, useEffect, useMemo, useState } from "react"
import {
  ChevronDown,
  Database,
  Search,
  Sparkles,
  Swords,
  Trophy,
  Users,
} from "lucide-react"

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
import { AthleteCompare } from "@/components/athlete-compare"
import { AthleteMediaPanel } from "@/components/athlete-media-panel"
import { AthletePortrait } from "@/components/athlete-portrait"
import { FanComments } from "@/components/fan-comments"
import { VisitorRankingPanel } from "@/components/visitor-ranking-panel"
import {
  ICON_SKILL_KEYS,
  SKILL_LABELS,
  SPORT_SKILL_KEYS,
  TIER_LABELS,
  type Athlete,
  type AthletesBundle,
  type SortKey,
  formatGeneratedAt,
  rankAthletes,
  statusLabel,
  uniqueSports,
} from "@/lib/athletes"
import {
  CRAFT_DISCLAIMER,
  CRAFT_SPORTS,
  craftSchemaForSport,
  getSportCraft,
} from "@/lib/sport-craft"
import { cn } from "cn"

type BoardMode = "data" | "community" | "mine" | "compare"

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

function formatMetricValue(value: number | string | null): string {
  if (value === null || value === undefined) return "—"
  if (typeof value === "number") return value.toLocaleString("en-US")
  return String(value)
}

export function RankingBoard() {
  const [boardMode, setBoardMode] = useState<BoardMode>("data")
  const [query, setQuery] = useState("")
  const [sport, setSport] = useState<string>("all")
  const [sortBy, setSortBy] = useState<SortKey>("peak")
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [compareLeftId, setCompareLeftId] = useState<string | null>(null)
  const [bundle, setBundle] = useState<AthletesBundle | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const deferredQuery = useDeferredValue(query)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        // Static shards under /data/athletes — avoids a giant prerendered API page.
        const metaRes = await fetch("/data/athletes/manifest.json")
        if (!metaRes.ok) {
          throw new Error(`Could not load athletes (${metaRes.status})`)
        }
        const meta = (await metaRes.json()) as {
          generatedAt: string
          formula: AthletesBundle["formula"]
          sources: AthletesBundle["sources"]
          parts: string[]
          athleteCount?: number
        }
        if (!Array.isArray(meta.parts) || meta.parts.length === 0) {
          throw new Error("Athletes index has no parts")
        }

        // Load shards in waves so we stay under browser connection limits.
        const athletes: Athlete[] = []
        const wave = 24
        for (let i = 0; i < meta.parts.length; i += wave) {
          const slice = meta.parts.slice(i, i + wave)
          const chunks = await Promise.all(
            slice.map(async (part) => {
              const res = await fetch(
                `/data/athletes/${encodeURIComponent(part)}`
              )
              if (!res.ok) {
                throw new Error(`Could not load ${part} (${res.status})`)
              }
              return (await res.json()) as Athlete[]
            })
          )
          for (const chunk of chunks) athletes.push(...chunk)
          if (cancelled) return
        }

        if (!cancelled) {
          setBundle({
            generatedAt: meta.generatedAt,
            formula: meta.formula,
            sources: meta.sources,
            athletes,
          })
          setLoadError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : "Could not load athletes"
          )
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  function openCompare(athleteId: string) {
    setCompareLeftId(athleteId)
    setBoardMode("compare")
    setExpandedId(null)
  }

  const allAthletes: Athlete[] = bundle?.athletes ?? []

  const sports = useMemo(() => uniqueSports(allAthletes), [allAthletes])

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
  }, [allAthletes, deferredQuery, sport, sortBy])

  const topScore = ranked[0]?.displayScore ?? 0
  const formula = bundle?.formula
  const sources = bundle?.sources ?? []

  return (
    <section id="ranking" className="mx-auto w-full max-w-5xl px-4 pb-20 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-display text-sm tracking-[0.2em] text-emerald-800 uppercase">
            Open-data ranking
          </p>
          <h2 className="font-display mt-1 text-3xl tracking-tight text-stone-900 sm:text-4xl">
            Rank the field
          </h2>
          <p className="mt-2 max-w-2xl text-stone-600">
            Sort by sporting peak, current form, or cultural icon — then argue
            it out in Compare and the community Top 10.
            {bundle?.generatedAt
              ? ` Snapshot: ${formatGeneratedAt(bundle.generatedAt)} (Vienna).`
              : " Loading snapshot…"}
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-stone-500">
          <Trophy className="size-4 text-emerald-700" />
          <span>
            {bundle
              ? `${allAthletes.length} athletes`
              : "Loading athletes…"}
            {boardMode === "data" && ranked.length > 0
              ? ` · Top ${topScore}`
              : ""}
          </span>
        </div>
      </div>

      {loadError ? (
        <p className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {loadError}
        </p>
      ) : null}

      <div className="mb-6 flex flex-wrap gap-2">
        {(
          [
            ["data", "Open data"],
            ["compare", "Compare"],
            ["community", "Community"],
            ["mine", "Rank yourself"],
          ] as const
        ).map(([id, label]) => (
          <Button
            key={id}
            type="button"
            variant={boardMode === id ? "default" : "outline"}
            className={cn(
              boardMode === id
                ? "bg-emerald-900 text-white hover:bg-emerald-800"
                : "border-stone-300 bg-white/90"
            )}
            onClick={() => setBoardMode(id)}
          >
            {id === "community" ? <Users className="size-4" /> : null}
            {id === "compare" ? <Swords className="size-4" /> : null}
            {label}
          </Button>
        ))}
      </div>

      {boardMode === "compare" ? (
        <AthleteCompare
          athletes={allAthletes}
          initialLeftId={compareLeftId}
        />
      ) : null}

      {boardMode === "community" || boardMode === "mine" ? (
        <VisitorRankingPanel mode={boardMode} athletes={allAthletes} />
      ) : null}

      {boardMode === "data" ? (
      <>
      <div className="mb-6 rounded-2xl border border-emerald-900/10 bg-white/70 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Database className="mt-0.5 size-5 shrink-0 text-emerald-800" />
          <div className="space-y-2 text-sm text-stone-600">
            <p className="font-medium text-stone-800">How the 1–100 levels are built</p>
            {formula ? (
              <>
                <p>{formula.overall}</p>
                {formula.peak ? <p>{formula.peak}</p> : null}
                {formula.current ? <p>{formula.current}</p> : null}
                {formula.icon ? <p>{formula.icon}</p> : null}
                <p>{formula.normalization}</p>
                <ul className="grid gap-1 sm:grid-cols-2">
                  {[...SPORT_SKILL_KEYS, ...ICON_SKILL_KEYS].map((key) => (
                    <li key={key}>
                      <span className="font-medium text-stone-800">
                        {SKILL_LABELS[key]}:
                      </span>{" "}
                      {formula.dimensions[key]}
                    </li>
                  ))}
                </ul>
                <p className="pt-1 text-stone-500">{CRAFT_DISCLAIMER}</p>
                <p className="text-stone-500">
                  Every sport has its own craft set (
                  {CRAFT_SPORTS.length} sports) — for example Tennis (
                  {craftSchemaForSport("Tennis")
                    .map((s) => s.label)
                    .join(", ")}
                  ), Football (
                  {craftSchemaForSport("Football")
                    .map((s) => s.label)
                    .join(", ")}
                  ), Biathlon (
                  {craftSchemaForSport("Biathlon")
                    .map((s) => s.label)
                    .join(", ")}
                  ).
                </p>
              </>
            ) : (
              <p>Loading ranking formula…</p>
            )}
          </div>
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
              onValueChange={(value) => setSortBy((value as SortKey) ?? "peak")}
            >
              <SelectTrigger className="h-11 w-full border-stone-300 bg-white/90">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="peak">Peak (sport only)</SelectItem>
                <SelectItem value="current">Current (active)</SelectItem>
                <SelectItem value="icon">Sports Icon</SelectItem>
                {[...SPORT_SKILL_KEYS, ...ICON_SKILL_KEYS].map((key) => (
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
        {!bundle && !loadError ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white/60 px-6 py-16 text-center">
            <p className="font-display text-xl text-stone-800">Loading athletes…</p>
            <p className="mt-2 text-stone-500">
              Fetching the open-data ranking snapshot.
            </p>
          </div>
        ) : ranked.length === 0 ? (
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
                  <AthletePortrait athlete={athlete} rank={athlete.rank} />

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
                      {statusLabel(athlete)}
                      {athlete.peakYear ? ` · Peak ${athlete.peakYear}` : ""}
                      {athlete.metrics.worldRank
                        ? ` · Current rank #${athlete.metrics.worldRank}`
                        : ""}
                      {athlete.metrics.peakWorldRank
                        ? ` · Peak rank #${athlete.metrics.peakWorldRank}`
                        : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="flex items-end gap-2.5 sm:gap-3.5">
                      <div className="text-right">
                        <p className="text-[10px] tracking-wide text-stone-400 uppercase">
                          Peak
                        </p>
                        <p
                          className={cn(
                            "font-display text-2xl leading-none tabular-nums sm:text-3xl",
                            scoreColor(athlete.peakScore)
                          )}
                        >
                          {athlete.peakScore}
                        </p>
                      </div>
                      <div className="text-right min-w-[2.75rem]">
                        <p className="text-[10px] tracking-wide text-stone-400 uppercase">
                          Now
                        </p>
                        {athlete.active && athlete.currentScore != null ? (
                          <p
                            className={cn(
                              "font-display text-2xl leading-none tabular-nums sm:text-3xl",
                              scoreColor(athlete.currentScore)
                            )}
                          >
                            {athlete.currentScore}
                          </p>
                        ) : (
                          <p className="font-display text-sm leading-8 text-stone-400 sm:text-base">
                            —
                          </p>
                        )}
                      </div>
                      <div className="text-right min-w-[2.75rem]">
                        <p className="text-[10px] tracking-wide text-stone-400 uppercase">
                          Icon
                        </p>
                        <p
                          className={cn(
                            "font-display text-xl leading-none tabular-nums text-stone-600 sm:text-2xl",
                            scoreColor(athlete.iconScore)
                          )}
                        >
                          {athlete.iconScore}
                        </p>
                      </div>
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
                        Peak {athlete.peakScore}/100
                        {athlete.active && athlete.currentScore != null
                          ? ` · Current ${athlete.currentScore}/100`
                          : ` · ${statusLabel(athlete)} (no current level)`}
                        {` · Icon ${athlete.iconScore}/100`}
                        {" · "}
                        {TIER_LABELS[athlete.tier]}
                        {athlete.wikidataId ? (
                          <>
                            {" · "}
                            <a
                              className="underline decoration-emerald-700/40 underline-offset-2 hover:text-emerald-900"
                              href={`https://www.wikidata.org/wiki/${athlete.wikidataId}`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {athlete.wikidataId}
                            </a>
                          </>
                        ) : null}
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="ml-auto border-emerald-800/20 bg-white text-emerald-900 hover:bg-emerald-50"
                          onClick={(event) => {
                            event.stopPropagation()
                            openCompare(athlete.id)
                          }}
                        >
                          <Swords className="size-3.5" />
                          Compare
                        </Button>
                      </div>

                      {(athlete.bio ||
                        athlete.peakYear ||
                        athlete.peakGame ||
                        athlete.imageUrl) && (
                        <div className="rounded-xl border border-emerald-900/10 bg-emerald-50/50 px-3 py-3 sm:px-4">
                          <div className="flex gap-3 sm:gap-4">
                            {athlete.imageUrl ? (
                              <AthletePortrait
                                athlete={athlete}
                                size="lg"
                                className="hidden sm:block"
                              />
                            ) : null}
                            <div className="min-w-0 flex-1">
                              {athlete.bio ? (
                                <p className="text-sm leading-relaxed text-stone-700">
                                  {athlete.bio}
                                </p>
                              ) : null}
                              {(athlete.peakYear || athlete.peakGame) && (
                                <div
                                  className={cn(
                                    "text-sm text-stone-700",
                                    athlete.bio &&
                                      "mt-3 border-t border-emerald-900/10 pt-3"
                                  )}
                                >
                                  <p className="font-medium text-emerald-950">
                                    Peak moment
                                    {athlete.peakYear
                                      ? ` · ${athlete.peakYear}`
                                      : ""}
                                  </p>
                                  {athlete.peakGame ? (
                                    <p className="mt-1 text-stone-700">
                                      {athlete.peakGame}
                                    </p>
                                  ) : null}
                                  {athlete.peakMomentSource ? (
                                    <p className="mt-1 text-xs text-stone-500">
                                      Source: {athlete.peakMomentSource}
                                    </p>
                                  ) : null}
                                </div>
                              )}
                              {athlete.imageSource ? (
                                <p className="mt-2 text-[11px] text-stone-500">
                                  Photo: {athlete.imageSource}
                                </p>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      )}

                      {isOpen ? <AthleteMediaPanel athlete={athlete} /> : null}
                      {isOpen ? <FanComments athlete={athlete} /> : null}

                      {athlete.active && athlete.currentSkills ? (
                        <div className="space-y-2">
                          <p className="text-xs text-stone-500">
                            {athlete.currentStandingMeta?.metric ===
                            "current_world_rank" ? (
                              <>
                                Current standing from live feed
                                {athlete.currentStandingMeta.source
                                  ? ` (${athlete.currentStandingMeta.source}`
                                  : ""}
                                {athlete.metrics.worldRank != null
                                  ? `, rank #${athlete.metrics.worldRank}`
                                  : ""}
                                {athlete.currentStandingMeta.source ? ")" : ""}
                                . Age-curve form and title pedigree are soft
                                weights only — pageviews do not affect Current.
                              </>
                            ) : (
                              <>
                                Current form uses a sport age curve
                                {athlete.metrics.primeAge
                                  ? ` (prime ≈ ${athlete.metrics.primeAge}`
                                  : ""}
                                {athlete.metrics.formFactor != null
                                  ? `, factor ${athlete.metrics.formFactor}`
                                  : ""}
                                {athlete.metrics.primeAge ? ")" : ""}.
                                Pure sporting estimate — fame stays in Sports
                                Icon.
                              </>
                            )}
                          </p>
                          <div className="grid gap-3 sm:grid-cols-3">
                            {(
                              [
                                ["standing", "Current standing"],
                                ["form", "Age-curve form"],
                                ["pedigree", "Titles × form"],
                              ] as const
                            ).map(([key, label]) => (
                              <div
                                key={key}
                                className="rounded-xl border border-emerald-900/10 bg-emerald-50/60 px-3 py-3"
                              >
                                <div className="flex items-center justify-between text-sm">
                                  <span className="font-medium text-stone-700">
                                    {label}
                                  </span>
                                  <span
                                    className={cn(
                                      "font-display tabular-nums",
                                      scoreColor(athlete.currentSkills![key])
                                    )}
                                  >
                                    {athlete.currentSkills![key]}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      <div className="space-y-3">
                        <p className="text-xs font-medium tracking-wide text-stone-500 uppercase">
                          Sporting dimensions (Peak / Current)
                        </p>
                        <div className="grid gap-3 sm:grid-cols-3">
                          {SPORT_SKILL_KEYS.map((key) => {
                            const value = athlete.skills[key]
                            const meta = athlete.skillMeta[key]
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
                                    style={{
                                      width: isOpen ? `${value}%` : "0%",
                                    }}
                                  />
                                </div>
                                <p className="mt-2 text-xs text-stone-500">
                                  Raw {meta.metric}:{" "}
                                  {formatMetricValue(meta.value)}
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-stone-400">
                                  {meta.source}
                                </p>
                              </div>
                            )
                          })}
                        </div>
                        <p className="pt-1 text-xs font-medium tracking-wide text-stone-500 uppercase">
                          Sports Icon dimensions (fame / influence)
                        </p>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                          {ICON_SKILL_KEYS.map((key) => {
                            const value = athlete.skills[key]
                            const meta = athlete.skillMeta[key]
                            return (
                              <div
                                key={key}
                                className="rounded-xl border border-stone-200/80 bg-white px-3 py-3"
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
                                    style={{
                                      width: isOpen ? `${value}%` : "0%",
                                    }}
                                  />
                                </div>
                                <p className="mt-2 text-xs text-stone-500">
                                  Raw {meta.metric}:{" "}
                                  {formatMetricValue(meta.value)}
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-stone-400">
                                  {meta.source}
                                </p>
                              </div>
                            )
                          })}
                        </div>
                        <p className="pt-2 text-xs font-medium tracking-wide text-stone-500 uppercase">
                          {athlete.sport} craft
                        </p>
                        <p className="text-[11px] leading-relaxed text-stone-400">
                          {CRAFT_DISCLAIMER}
                        </p>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                          {getSportCraft(athlete).map((craft) => (
                            <div
                              key={craft.key}
                              className="rounded-xl border border-teal-900/10 bg-teal-50/40 px-3 py-3"
                            >
                              <div className="mb-2 flex items-center justify-between text-sm">
                                <span className="font-medium text-stone-700">
                                  {craft.label}
                                </span>
                                <span
                                  className={cn(
                                    "font-display tabular-nums",
                                    scoreColor(craft.score)
                                  )}
                                >
                                  {craft.score}
                                </span>
                              </div>
                              <div className="h-1.5 overflow-hidden rounded-full bg-stone-200">
                                <div
                                  className={cn(
                                    "h-full rounded-full transition-[width] duration-700 ease-out",
                                    barColor(craft.score)
                                  )}
                                  style={{
                                    width: isOpen ? `${craft.score}%` : "0%",
                                  }}
                                />
                              </div>
                              <p className="mt-2 text-xs leading-relaxed text-stone-400">
                                {craft.note}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {(athlete.metrics.sampleMajors.length > 0 ||
                        athlete.metrics.sampleAwards.length > 0) && (
                        <div className="rounded-xl border border-stone-200 bg-white px-3 py-3 text-sm text-stone-600">
                          <p className="font-medium text-stone-800">
                            Sample major titles
                          </p>
                          <p className="mt-1">
                            {(athlete.metrics.sampleMajors.length > 0
                              ? athlete.metrics.sampleMajors
                              : athlete.metrics.sampleAwards
                            ).join(" · ")}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            )
          })
        )}
      </div>

      </>
      ) : null}

      <div id="sources" className="mt-12 rounded-2xl border border-stone-200 bg-white/70 p-5">
        <h3 className="font-display text-2xl text-stone-900">Data sources</h3>
        <ul className="mt-4 space-y-3 text-sm text-stone-600">
          {sources.map((source) => (
            <li key={`${source.name}-${source.url}`}>
              <a
                href={source.url}
                className="font-medium text-emerald-900 underline-offset-2 hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                {source.name}
              </a>
              <span className="text-stone-400"> · {source.license}</span>
              <div className="text-stone-500">
                Used for: {source.usedFor.join(", ")}
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-stone-400">
          Peak/Current ignore sitelinks, pageviews, and Wikidata accolades noise.
          Peak is major titles + world standing. Sports Icon is fame, reach, and
          cultural influence.
        </p>
      </div>
    </section>
  )
}
