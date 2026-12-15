import { athletes } from "@/lib/athletes-data"
import { MAX_RANKED } from "@/lib/ranking-constants"

export { MAX_RANKED }

const athleteIdSet = new Set(athletes.map((a) => a.id))

export function isKnownAthleteId(id: string): boolean {
  return athleteIdSet.has(id)
}

export { sanitizeDisplayName } from "@/lib/visitor"

export function sanitizeAthleteIds(raw: unknown): string[] | null {
  if (!Array.isArray(raw)) return null
  const ids: string[] = []
  const seen = new Set<string>()
  for (const item of raw) {
    if (typeof item !== "string") return null
    const id = item.trim()
    if (!id || seen.has(id) || !isKnownAthleteId(id)) continue
    seen.add(id)
    ids.push(id)
    if (ids.length > MAX_RANKED) return null
  }
  if (ids.length < 1 || ids.length > MAX_RANKED) return null
  return ids
}

export { sameOriginWriteAllowed } from "@/lib/visitor"

export type CommunityEntry = {
  athleteId: string
  points: number
  votes: number
  score: number
}

/** Borda: rank 1 gets MAX_RANKED points, rank 2 gets MAX_RANKED-1, ... */
export function aggregateCommunity(
  lists: string[][]
): CommunityEntry[] {
  const points = new Map<string, number>()
  const votes = new Map<string, number>()
  for (const list of lists) {
    list.forEach((athleteId, index) => {
      const add = Math.max(1, MAX_RANKED - index)
      points.set(athleteId, (points.get(athleteId) || 0) + add)
      votes.set(athleteId, (votes.get(athleteId) || 0) + 1)
    })
  }
  const maxPoints = Math.max(1, ...points.values())
  return [...points.entries()]
    .map(([athleteId, pts]) => ({
      athleteId,
      points: pts,
      votes: votes.get(athleteId) || 0,
      score: Math.min(
        100,
        Math.max(1, Math.round((pts / maxPoints) * 99) + 1)
      ),
    }))
    .sort((a, b) => b.points - a.points || b.votes - a.votes)
}
