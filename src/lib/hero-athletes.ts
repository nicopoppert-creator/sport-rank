import "server-only"

import { athletes } from "@/lib/athletes-data"

export type HeroPortrait = {
  id: string
  name: string
  sport: string
  imageUrl: string
}

/**
 * Dense hero mosaic: many recognizable athletes with portraits.
 * Prefer high Peak / Icon faces, then fill with other sports for variety.
 */
export function getHeroPortraits(limit = 72): HeroPortrait[] {
  const withImages = athletes.filter(
    (a): a is typeof a & { imageUrl: string } => Boolean(a.imageUrl)
  )

  const ranked = [...withImages].sort(
    (a, b) =>
      b.peakScore + b.iconScore - (a.peakScore + a.iconScore) ||
      a.name.localeCompare(b.name, "en")
  )

  const picked: HeroPortrait[] = []
  const seenSports = new Set<string>()
  const used = new Set<string>()

  // First pass: one strong face per sport for breadth
  for (const athlete of ranked) {
    if (picked.length >= Math.min(24, limit)) break
    if (seenSports.has(athlete.sport)) continue
    seenSports.add(athlete.sport)
    used.add(athlete.id)
    picked.push({
      id: athlete.id,
      name: athlete.name,
      sport: athlete.sport,
      imageUrl: athlete.imageUrl,
    })
  }

  // Fill remaining with top overall faces
  for (const athlete of ranked) {
    if (picked.length >= limit) break
    if (used.has(athlete.id)) continue
    used.add(athlete.id)
    picked.push({
      id: athlete.id,
      name: athlete.name,
      sport: athlete.sport,
      imageUrl: athlete.imageUrl,
    })
  }

  return picked
}
