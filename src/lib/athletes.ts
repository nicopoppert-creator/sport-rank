export type SportSkillKey = "standing" | "accolades" | "majors"
export type IconSkillKey = "brand" | "notability" | "attention" | "longevity"
export type SkillKey = SportSkillKey | IconSkillKey

export type SkillMeta = {
  metric: string
  value: number | string | null
  source: string
}

export type AthleteMetrics = {
  awardCount: number
  majorAwardCount: number
  majorPoints?: number
  wikidataMajorCount?: number
  catalogMajorCount?: number
  sitelinks: number
  pageviews90d: number
  birthYear: number | null
  age: number | null
  careerYears: number
  /** Elite debut year when known / inferred. */
  careerStartYear?: number | null
  /** Years from elite debut to retirement (or now if active). */
  activeCareerYears?: number
  /** Peak standing/majors blend used inside longevity. */
  careerLevel?: number
  worldRank: number | null
  worldRankPoints: number | null
  worldRankSource: string | null
  rankListSize: number | null
  peakWorldRank: number | null
  peakWorldRankSource: string | null
  active: boolean
  statusReason: string
  careerEndYear: number | null
  primeAge?: number
  formFactor?: number
  brandScore?: number
  brandName?: string | null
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
  bio?: string | null
  peakYear?: number | null
  peakGame?: string | null
  peakMomentSource?: string | null
  youtubeChannelId?: string | null
  /** Wikimedia portrait thumbnail (Wikipedia page image or Wikidata P18). */
  imageUrl?: string | null
  imageSource?: string | null
  metrics: AthleteMetrics
  skills: Record<SkillKey, number>
  skillMeta: Record<SkillKey, SkillMeta>
  score: number
  peakScore: number
  /** Cultural / popularity index — never feeds Peak or Current. */
  iconScore: number
  currentScore: number | null
  currentSkills: {
    standing: number
    form: number
    pedigree: number
  } | null
  currentStandingMeta?: SkillMeta | null
  active: boolean
  statusReason: string
}

export type AthletesBundle = {
  generatedAt: string
  formula: {
    overall: string
    peak?: string
    current?: string
    icon?: string
    normalization: string
    dimensions: Record<string, string>
  }
  sources: Array<{
    name: string
    license: string
    url: string
    usedFor: string[]
  }>
  athletes: Athlete[]
}

export const SKILL_LABELS: Record<SkillKey, string> = {
  standing: "World Standing",
  accolades: "Accolades",
  majors: "Major Titles",
  brand: "Brand Power",
  notability: "Notability",
  attention: "Public Attention",
  longevity: "Career Longevity",
}

export const SPORT_SKILL_KEYS: SportSkillKey[] = [
  "standing",
  "accolades",
  "majors",
]
export const ICON_SKILL_KEYS: IconSkillKey[] = [
  "brand",
  "notability",
  "attention",
  "longevity",
]
export const SKILL_KEYS = Object.keys(SKILL_LABELS) as SkillKey[]

export function overallScore(skills: Record<string, number>): number {
  const values = Object.values(skills)
  return Math.min(
    100,
    Math.max(1, Math.round(values.reduce((sum, v) => sum + v, 0) / values.length))
  )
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

export type SortKey = "peak" | "current" | "icon" | SkillKey

export type RankedAthlete = Athlete & {
  rank: number
  tier: ReturnType<typeof scoreTier>
  displayScore: number
}

export function rankAthletes(
  list: Athlete[],
  sortSkill: SortKey = "peak"
): RankedAthlete[] {
  const scored = list
    .map((athlete) => {
      let displayScore: number | null = athlete.peakScore
      if (sortSkill === "peak") displayScore = athlete.peakScore
      else if (sortSkill === "current") displayScore = athlete.currentScore
      else if (sortSkill === "icon") displayScore = athlete.iconScore
      else displayScore = athlete.skills[sortSkill]

      return {
        ...athlete,
        displayScore: displayScore ?? -1,
        tier: scoreTier(athlete.peakScore),
        rank: 0,
      }
    })
    .filter((athlete) => (sortSkill === "current" ? athlete.active : true))

  scored.sort((a, b) => {
    if (b.displayScore !== a.displayScore) return b.displayScore - a.displayScore
    return a.name.localeCompare(b.name, "en")
  })

  return scored.map((athlete, index) => ({ ...athlete, rank: index + 1 }))
}

export function uniqueSports(list: Athlete[]): string[] {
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

export function statusLabel(athlete: Athlete): string {
  if (athlete.active) return "Active"
  if (athlete.statusReason === "deceased") return "Deceased"
  if (athlete.metrics.careerEndYear) return `Retired ${athlete.metrics.careerEndYear}`
  return "Retired"
}
