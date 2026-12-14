import generated from "@/data/athletes.generated.json"

export type SkillKey =
  | "standing"
  | "accolades"
  | "majors"
  | "notability"
  | "attention"
  | "longevity"

export type SkillMeta = {
  metric: string
  value: number | string | null
  source: string
}

export type AthleteMetrics = {
  awardCount: number
  majorAwardCount: number
  sitelinks: number
  pageviews90d: number
  birthYear: number | null
  age: number | null
  careerYears: number
  worldRank: number | null
  worldRankPoints: number | null
  worldRankSource: string | null
  rankListSize: number | null
  sampleAwards: string[]
  sampleMajors: string[]
}

export type Athlete = {
  id: string
  name: string
  sport: string
  country: string
  club?: string | null
  wikidataId?: string | null
  wikipediaTitle?: string | null
  metrics: AthleteMetrics
  skills: Record<SkillKey, number>
  skillMeta: Record<SkillKey, SkillMeta>
  score: number
}

export const SKILL_LABELS: Record<SkillKey, string> = {
  standing: "World Standing",
  accolades: "Accolades",
  majors: "Major Titles",
  notability: "Notability",
  attention: "Public Attention",
  longevity: "Longevity",
}

export const SKILL_KEYS = Object.keys(SKILL_LABELS) as SkillKey[]

export const dataBundle = generated

export const athletes = generated.athletes as Athlete[]

export function overallScore(skills: Record<SkillKey, number>): number {
  const values = SKILL_KEYS.map((key) => skills[key])
  return Math.min(100, Math.max(1, Math.round(values.reduce((sum, v) => sum + v, 0) / values.length)))
}

export function scoreTier(score: number): "elite" | "strong" | "solid" | "rising" {
  if (score >= 90) return "elite"
  if (score >= 80) return "strong"
  if (score >= 70) return "solid"
  return "rising"
}

export const TIER_LABELS = {
  elite: "Elite",
  strong: "Strong",
  solid: "Solid",
  rising: "Rising",
} as const

export type RankedAthlete = Athlete & {
  rank: number
  tier: ReturnType<typeof scoreTier>
  displayScore: number
}

export function rankAthletes(
  list: Athlete[] = athletes,
  sortSkill?: SkillKey | "overall"
): RankedAthlete[] {
  const scored = list.map((athlete) => {
    const displayScore =
      sortSkill && sortSkill !== "overall"
        ? athlete.skills[sortSkill]
        : athlete.score
    return {
      ...athlete,
      displayScore,
      tier: scoreTier(athlete.score),
      rank: 0,
    }
  })

  scored.sort((a, b) => {
    if (b.displayScore !== a.displayScore) return b.displayScore - a.displayScore
    return a.name.localeCompare(b.name, "en")
  })

  return scored.map((athlete, index) => ({ ...athlete, rank: index + 1 }))
}

export function uniqueSports(list: Athlete[] = athletes): string[] {
  return [...new Set(list.map((athlete) => athlete.sport))].sort((a, b) =>
    a.localeCompare(b, "en")
  )
}

export function formatGeneratedAt(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Europe/Vienna",
    }).format(new Date(iso))
  } catch {
    return iso
  }
}
