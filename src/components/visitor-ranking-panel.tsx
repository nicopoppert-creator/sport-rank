"use client"

import { useEffect, useMemo, useState, useTransition } from "react"
import { ArrowDown, ArrowUp, Plus, Trash2, Users } from "lucide-react"

import { AthletePortrait } from "@/components/athlete-portrait"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Athlete } from "@/lib/athletes"
import { MAX_RANKED } from "@/lib/ranking-constants"
import { cn } from "cn"

type CommunityEntry = {
  athleteId: string
  points: number
  votes: number
  score: number
}

type RankingPayload = {
  submissionCount: number
  mine: {
    displayName: string
    athleteIds: string[]
    updatedAt: string
  } | null
  community: CommunityEntry[]
  recent?: {
    displayName: string
    athleteIds: string[]
    updatedAt: string
  }[]
}

export function VisitorRankingPanel({
  mode,
  athletes,
}: {
  mode: "community" | "mine"
  athletes: Athlete[]
}) {
  const byId = useMemo(
    () => new Map(athletes.map((a) => [a.id, a])),
    [athletes]
  )
  const allAthletes = athletes
  const [data, setData] = useState<RankingPayload | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [displayName, setDisplayName] = useState("")
  const [picks, setPicks] = useState<string[]>([])
  const [search, setSearch] = useState("")
  const [saveMessage, setSaveMessage] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch("/api/visitor-rankings", {
          credentials: "same-origin",
        })
        if (!res.ok) throw new Error(`Load failed (${res.status})`)
        const json = (await res.json()) as RankingPayload
        if (cancelled) return
        setData(json)
        if (json.mine) {
          setDisplayName(json.mine.displayName)
          setPicks(json.mine.athleteIds)
        }
        setError(null)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load rankings")
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const suggestions = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (q.length < 1) return [] as Athlete[]
    return allAthletes
      .filter((a) => {
        if (picks.includes(a.id)) return false
        return `${a.name} ${a.sport} ${a.country}`.toLowerCase().includes(q)
      })
      .slice(0, 8)
  }, [search, picks])

  function move(index: number, dir: -1 | 1) {
    const next = index + dir
    if (next < 0 || next >= picks.length) return
    setPicks((prev) => {
      const copy = [...prev]
      ;[copy[index], copy[next]] = [copy[next], copy[index]]
      return copy
    })
  }

  function addAthlete(id: string) {
    if (picks.length >= MAX_RANKED || picks.includes(id)) return
    setPicks((prev) => [...prev, id])
    setSearch("")
  }

  function save() {
    setSaveMessage(null)
    startTransition(async () => {
      try {
        const res = await fetch("/api/visitor-rankings", {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ displayName, athleteIds: picks }),
        })
        const json = await res.json()
        if (!res.ok) {
          throw new Error(json.hint || json.error || `Save failed (${res.status})`)
        }
        setData({
          submissionCount: json.submissionCount,
          mine: json.mine,
          community: json.community,
          recent: json.recent ?? [],
        })
        setSaveMessage("Saved. Your ranking now feeds the community board.")
        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Save failed")
      }
    })
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white/70 p-6 text-sm text-stone-500">
        Loading visitor rankings…
      </div>
    )
  }

  if (mode === "community") {
    const list = data?.community || []
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-emerald-900/10 bg-white/70 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <Users className="mt-0.5 size-5 shrink-0 text-emerald-800" />
            <div className="text-sm text-stone-600">
              <p className="font-medium text-stone-800">Community ranking</p>
              <p className="mt-1">
                Aggregated from visitor Top {MAX_RANKED} lists (Borda points).{" "}
                {data?.submissionCount ?? 0} submission
                {(data?.submissionCount ?? 0) === 1 ? "" : "s"} so far.
              </p>
            </div>
          </div>
        </div>
        {error ? (
          <p className="text-sm text-red-700">{error}</p>
        ) : null}
        {list.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-stone-300 bg-white/50 px-4 py-10 text-center text-sm text-stone-500">
            No visitor rankings yet. Switch to “Rank yourself” and submit a Top{" "}
            {MAX_RANKED}.
          </p>
        ) : (
          <div className="space-y-2">
            {list.slice(0, 100).map((entry, index) => {
              const athlete = byId.get(entry.athleteId)
              if (!athlete) return null
              return (
                <div
                  key={entry.athleteId}
                  className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white px-3 py-3 sm:px-4"
                >
                  <AthletePortrait
                    athlete={athlete}
                    rank={index + 1}
                    size="sm"
                    className="rounded-full"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-stone-900">
                      {athlete.name}
                    </p>
                    <p className="truncate text-xs text-stone-500">
                      {athlete.sport} · {athlete.country} · {entry.votes} vote
                      {entry.votes === 1 ? "" : "s"} · {entry.points} pts
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] tracking-wide text-stone-400 uppercase">
                      Community
                    </p>
                    <p className="font-display text-2xl text-emerald-800">
                      {entry.score}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
        {(data?.recent?.length ?? 0) > 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white/70 p-4">
            <p className="text-sm font-medium text-stone-800">Recent lists</p>
            <ul className="mt-3 space-y-2 text-sm text-stone-600">
              {data!.recent!.map((row) => (
                <li key={`${row.displayName}-${row.updatedAt}`}>
                  <span className="font-medium text-stone-800">
                    {row.displayName}
                  </span>
                  <span className="text-stone-400"> — </span>
                  {row.athleteIds
                    .map((id) => byId.get(id)?.name || id)
                    .join(", ")}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-emerald-900/10 bg-white/70 p-4 sm:p-5">
        <p className="font-medium text-stone-800">Build your Top {MAX_RANKED}</p>
        <p className="mt-1 text-sm text-stone-600">
          Order matters: #1 earns the most community points. One list per
          browser — you can update it anytime.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
          <Input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Display name"
            maxLength={40}
            aria-label="Display name"
          />
          <Button
            type="button"
            onClick={save}
            disabled={pending || picks.length < 1 || displayName.trim().length < 1}
            className="bg-emerald-900 text-white hover:bg-emerald-800"
          >
            {pending ? "Saving…" : "Save ranking"}
          </Button>
        </div>
        {saveMessage ? (
          <p className="mt-2 text-sm text-emerald-800">{saveMessage}</p>
        ) : null}
        {error ? <p className="mt-2 text-sm text-red-700">{error}</p> : null}
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-4">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search athletes to add…"
          aria-label="Search athletes to add"
        />
        {suggestions.length > 0 ? (
          <ul className="mt-2 divide-y divide-stone-100 rounded-xl border border-stone-200">
            {suggestions.map((athlete) => (
              <li key={athlete.id}>
                <button
                  type="button"
                  onClick={() => addAthlete(athlete.id)}
                  className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-stone-50"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <AthletePortrait athlete={athlete} size="sm" />
                    <span className="min-w-0">
                      <span className="font-medium text-stone-900">
                        {athlete.name}
                      </span>
                      <span className="text-stone-500">
                        {" "}
                        · {athlete.sport} · {athlete.country}
                      </span>
                    </span>
                  </span>
                  <Plus className="size-4 shrink-0 text-emerald-700" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="space-y-2">
        {picks.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-stone-300 bg-white/50 px-4 py-10 text-center text-sm text-stone-500">
            Your list is empty. Search and add up to {MAX_RANKED} athletes.
          </p>
        ) : (
          picks.map((id, index) => {
            const athlete = byId.get(id)
            if (!athlete) return null
            return (
              <div
                key={id}
                className="flex items-center gap-2 rounded-2xl border border-stone-200 bg-white px-3 py-3 sm:gap-3 sm:px-4"
              >
                <AthletePortrait athlete={athlete} rank={index + 1} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-stone-900">
                    {athlete.name}
                  </p>
                  <p className="truncate text-xs text-stone-500">
                    {athlete.sport} · {athlete.country}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label="Move up"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                  >
                    <ArrowUp className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label="Move down"
                    onClick={() => move(index, 1)}
                    disabled={index === picks.length - 1}
                  >
                    <ArrowDown className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label="Remove"
                    onClick={() =>
                      setPicks((prev) => prev.filter((x) => x !== id))
                    }
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            )
          })
        )}
        <p
          className={cn(
            "text-xs text-stone-400",
            picks.length >= MAX_RANKED && "text-amber-700"
          )}
        >
          {picks.length}/{MAX_RANKED} selected
        </p>
      </div>
    </div>
  )
}
