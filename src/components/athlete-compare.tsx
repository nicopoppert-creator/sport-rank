"use client"

import { useDeferredValue, useEffect, useMemo, useState } from "react"
import { ArrowLeftRight, Search, Swords, X } from "lucide-react"

import { AthletePortrait } from "@/components/athlete-portrait"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  ICON_SKILL_KEYS,
  SKILL_LABELS,
  SPORT_SKILL_KEYS,
  statusLabel,
  type Athlete,
} from "@/lib/athletes"
import { CRAFT_DISCLAIMER, getSportCraft } from "@/lib/sport-craft"
import { cn } from "cn"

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

function AthletePicker({
  label,
  athletes,
  selected,
  excludeId,
  onSelect,
  onClear,
}: {
  label: string
  athletes: Athlete[]
  selected: Athlete | null
  excludeId?: string | null
  onSelect: (athlete: Athlete) => void
  onClear: () => void
}) {
  const [search, setSearch] = useState("")
  const deferred = useDeferredValue(search)

  const suggestions = useMemo(() => {
    const q = deferred.trim().toLowerCase()
    if (q.length < 1) return [] as Athlete[]
    return athletes
      .filter((a) => {
        if (excludeId && a.id === excludeId) return false
        if (selected && a.id === selected.id) return false
        return `${a.name} ${a.sport} ${a.country} ${a.club ?? ""}`
          .toLowerCase()
          .includes(q)
      })
      .slice(0, 8)
  }, [athletes, deferred, excludeId, selected])

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4">
      <p className="text-xs tracking-wide text-stone-400 uppercase">{label}</p>
      {selected ? (
        <div className="mt-3 flex items-start gap-3">
          <AthletePortrait athlete={selected} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-xl text-stone-900">
              {selected.name}
            </p>
            <p className="mt-1 truncate text-sm text-stone-500">
              {selected.sport} · {selected.country}
              {selected.club ? ` · ${selected.club}` : ""}
            </p>
            <p className="mt-1 text-xs text-stone-500">
              {statusLabel(selected)}
              {selected.peakYear ? ` · Peak ${selected.peakYear}` : ""}
            </p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mt-2 -ml-2 text-stone-500"
              onClick={onClear}
            >
              <X className="size-4" />
              Clear
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search athlete…"
              className="h-11 border-stone-300 pl-10"
              aria-label={`Search ${label}`}
            />
          </div>
          {suggestions.length > 0 ? (
            <ul className="mt-2 divide-y divide-stone-100 overflow-hidden rounded-xl border border-stone-200">
              {suggestions.map((athlete) => (
                <li key={athlete.id}>
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-stone-50"
                    onClick={() => {
                      onSelect(athlete)
                      setSearch("")
                    }}
                  >
                    <AthletePortrait athlete={athlete} size="sm" />
                    <span className="min-w-0">
                      <span className="font-medium text-stone-900">
                        {athlete.name}
                      </span>
                      <span className="text-stone-500">
                        {" "}
                        · {athlete.sport}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      )}
    </div>
  )
}

function DualMetric({
  label,
  left,
  right,
  leftName,
  rightName,
}: {
  label: string
  left: number | null
  right: number | null
  leftName: string
  rightName: string
}) {
  const leftScore = left ?? 0
  const rightScore = right ?? 0
  const bothMissing = left == null && right == null
  const leftWins = left != null && (right == null || left > right)
  const rightWins = right != null && (left == null || right > left)
  const tie = left != null && right != null && left === right

  return (
    <div className="rounded-xl border border-stone-200/80 bg-white/80 px-3 py-3 sm:px-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-stone-700">{label}</p>
        <p className="text-xs text-stone-400">
          {bothMissing
            ? "—"
            : tie
              ? "Tie"
              : leftWins
                ? leftName
                : rightWins
                  ? rightName
                  : ""}
        </p>
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3">
        <div className="text-right">
          <p
            className={cn(
              "font-display text-2xl tabular-nums",
              left == null ? "text-stone-400" : scoreColor(leftScore),
              leftWins && "underline decoration-emerald-700/40 underline-offset-4"
            )}
          >
            {left == null ? "—" : left}
          </p>
        </div>
        <p className="text-[10px] tracking-wide text-stone-400 uppercase">vs</p>
        <div>
          <p
            className={cn(
              "font-display text-2xl tabular-nums",
              right == null ? "text-stone-400" : scoreColor(rightScore),
              rightWins && "underline decoration-emerald-700/40 underline-offset-4"
            )}
          >
            {right == null ? "—" : right}
          </p>
        </div>
      </div>
      {!bothMissing ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="h-1.5 overflow-hidden rounded-full bg-stone-100">
            <div
              className={cn(
                "h-full rounded-full transition-[width] duration-700 ease-out",
                left == null ? "bg-stone-200" : barColor(leftScore)
              )}
              style={{ width: `${left == null ? 0 : leftScore}%` }}
            />
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-stone-100">
            <div
              className={cn(
                "h-full rounded-full transition-[width] duration-700 ease-out",
                right == null ? "bg-stone-200" : barColor(rightScore)
              )}
              style={{ width: `${right == null ? 0 : rightScore}%` }}
            />
          </div>
        </div>
      ) : null}
    </div>
  )
}

const QUICK_DUELS: [string, string][] = [
  ["Lionel Messi", "Cristiano Ronaldo"],
  ["LeBron James", "Michael Jordan"],
  ["Serena Williams", "Steffi Graf"],
  ["Max Verstappen", "Lewis Hamilton"],
]

export function AthleteCompare({
  athletes,
  initialLeftId = null,
  initialRightId = null,
}: {
  athletes: Athlete[]
  initialLeftId?: string | null
  initialRightId?: string | null
}) {
  const byId = useMemo(
    () => new Map(athletes.map((a) => [a.id, a])),
    [athletes]
  )
  const byName = useMemo(
    () => new Map(athletes.map((a) => [a.name, a])),
    [athletes]
  )

  const [leftId, setLeftId] = useState<string | null>(initialLeftId)
  const [rightId, setRightId] = useState<string | null>(initialRightId)

  useEffect(() => {
    if (initialLeftId) setLeftId(initialLeftId)
  }, [initialLeftId])

  useEffect(() => {
    if (initialRightId) setRightId(initialRightId)
  }, [initialRightId])

  const left = leftId ? byId.get(leftId) ?? null : null
  const right = rightId ? byId.get(rightId) ?? null : null

  function loadDuel(aName: string, bName: string) {
    const a = byName.get(aName)
    const b = byName.get(bName)
    if (a) setLeftId(a.id)
    if (b) setRightId(b.id)
  }

  function swap() {
    setLeftId(rightId)
    setRightId(leftId)
  }

  const peakWinner =
    left && right
      ? left.peakScore === right.peakScore
        ? "Tie on peak"
        : left.peakScore > right.peakScore
          ? `${left.name} leads on peak`
          : `${right.name} leads on peak`
      : null

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-emerald-900/10 bg-white/70 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Swords className="mt-0.5 size-5 shrink-0 text-emerald-800" />
          <div className="text-sm text-stone-600">
            <p className="font-medium text-stone-800">Head-to-head</p>
            <p className="mt-1">
              Pick two athletes and compare sporting Peak/Current, Sports Icon,
              and every skill dimension. Higher score wins each row.
            </p>
          </div>
        </div>
        {!left && !right ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {QUICK_DUELS.map(([a, b]) => (
              <Button
                key={`${a}-${b}`}
                type="button"
                variant="outline"
                className="border-stone-300 bg-white"
                onClick={() => loadDuel(a, b)}
              >
                {a.split(" ").slice(-1)[0]} vs {b.split(" ").slice(-1)[0]}
              </Button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-start">
        <AthletePicker
          label="Athlete A"
          athletes={athletes}
          selected={left}
          excludeId={rightId}
          onSelect={(a) => setLeftId(a.id)}
          onClear={() => setLeftId(null)}
        />
        <div className="flex justify-center lg:pt-10">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="rounded-full border-stone-300 bg-white"
            onClick={swap}
            disabled={!left && !right}
            aria-label="Swap athletes"
          >
            <ArrowLeftRight className="size-4" />
          </Button>
        </div>
        <AthletePicker
          label="Athlete B"
          athletes={athletes}
          selected={right}
          excludeId={leftId}
          onSelect={(a) => setRightId(a.id)}
          onClear={() => setRightId(null)}
        />
      </div>

      {left && right ? (
        <div className="space-y-3">
          {peakWinner ? (
            <p className="text-center font-display text-lg text-emerald-900">
              {peakWinner}
            </p>
          ) : null}
          <DualMetric
            label="Peak (sport)"
            left={left.peakScore}
            right={right.peakScore}
            leftName={left.name}
            rightName={right.name}
          />
          <DualMetric
            label="Current (sport)"
            left={left.active ? left.currentScore : null}
            right={right.active ? right.currentScore : null}
            leftName={left.name}
            rightName={right.name}
          />
          <DualMetric
            label="Sports Icon"
            left={left.iconScore}
            right={right.iconScore}
            leftName={left.name}
            rightName={right.name}
          />
          {SPORT_SKILL_KEYS.map((key) => (
            <DualMetric
              key={key}
              label={SKILL_LABELS[key]}
              left={left.skills[key]}
              right={right.skills[key]}
              leftName={left.name}
              rightName={right.name}
            />
          ))}
          {ICON_SKILL_KEYS.map((key) => (
            <DualMetric
              key={key}
              label={`${SKILL_LABELS[key]} (Icon)`}
              left={left.skills[key]}
              right={right.skills[key]}
              leftName={left.name}
              rightName={right.name}
            />
          ))}
          {left.sport === right.sport ? (
            <>
              <p className="pt-2 text-center text-xs font-medium tracking-wide text-stone-500 uppercase">
                {left.sport} craft
              </p>
              <p className="text-center text-[11px] text-stone-400">
                {CRAFT_DISCLAIMER}
              </p>
              {(() => {
                const leftCraft = getSportCraft(left)
                const rightCraft = new Map(
                  getSportCraft(right).map((c) => [c.key, c.score])
                )
                return leftCraft.map((craft) => (
                  <DualMetric
                    key={craft.key}
                    label={craft.label}
                    left={craft.score}
                    right={rightCraft.get(craft.key) ?? null}
                    leftName={left.name}
                    rightName={right.name}
                  />
                ))
              })()}
            </>
          ) : (
            <p className="rounded-xl border border-dashed border-stone-300 bg-stone-50 px-3 py-3 text-center text-xs text-stone-500">
              Sport craft compares only when both athletes share the same sport.
            </p>
          )}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-stone-300 bg-white/50 px-4 py-10 text-center text-sm text-stone-500">
          Select two athletes to unlock the side-by-side breakdown.
        </p>
      )}
    </div>
  )
}
