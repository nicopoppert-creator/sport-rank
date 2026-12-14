export type SkillKey =
  | "technik"
  | "athletik"
  | "mental"
  | "erfolge"
  | "konstanz"
  | "einfluss"

export type Athlete = {
  id: string
  name: string
  sport: string
  country: string
  club?: string
  skills: Record<SkillKey, number>
}

export const SKILL_LABELS: Record<SkillKey, string> = {
  technik: "Technik",
  athletik: "Athletik",
  mental: "Mentalität",
  erfolge: "Erfolge",
  konstanz: "Konstanz",
  einfluss: "Einfluss",
}

export const SKILL_KEYS = Object.keys(SKILL_LABELS) as SkillKey[]

/** Durchschnitt aller Fähigkeiten, gerundet auf 1–100. */
export function overallScore(skills: Record<SkillKey, number>): number {
  const values = SKILL_KEYS.map((key) => skills[key])
  const avg = values.reduce((sum, value) => sum + value, 0) / values.length
  return Math.min(100, Math.max(1, Math.round(avg)))
}

export function scoreTier(score: number): "elite" | "stark" | "solide" | "aufbau" {
  if (score >= 90) return "elite"
  if (score >= 80) return "stark"
  if (score >= 70) return "solide"
  return "aufbau"
}

export const TIER_LABELS = {
  elite: "Elite",
  stark: "Stark",
  solide: "Solide",
  aufbau: "Aufbau",
} as const

export const athletes: Athlete[] = [
  {
    id: "mueller-lena",
    name: "Lena Müller",
    sport: "Fußball",
    country: "Deutschland",
    club: "FC Bayern München",
    skills: { technik: 94, athletik: 88, mental: 91, erfolge: 90, konstanz: 89, einfluss: 86 },
  },
  {
    id: "rossi-marco",
    name: "Marco Rossi",
    sport: "Fußball",
    country: "Italien",
    club: "Inter Mailand",
    skills: { technik: 91, athletik: 84, mental: 87, erfolge: 88, konstanz: 85, einfluss: 82 },
  },
  {
    id: "novak-elia",
    name: "Elia Novak",
    sport: "Tennis",
    country: "Österreich",
    skills: { technik: 93, athletik: 90, mental: 95, erfolge: 92, konstanz: 88, einfluss: 84 },
  },
  {
    id: "chen-mei",
    name: "Mei Chen",
    sport: "Tennis",
    country: "China",
    skills: { technik: 89, athletik: 86, mental: 88, erfolge: 83, konstanz: 90, einfluss: 78 },
  },
  {
    id: "okafor-jamal",
    name: "Jamal Okafor",
    sport: "Basketball",
    country: "USA",
    club: "Milwaukee Bucks",
    skills: { technik: 90, athletik: 96, mental: 85, erfolge: 87, konstanz: 84, einfluss: 91 },
  },
  {
    id: "berger-anna",
    name: "Anna Berger",
    sport: "Basketball",
    country: "Deutschland",
    club: "ALBA Berlin",
    skills: { technik: 86, athletik: 88, mental: 90, erfolge: 79, konstanz: 87, einfluss: 74 },
  },
  {
    id: "holm-sigrid",
    name: "Sigrid Holm",
    sport: "Schwimmen",
    country: "Schweden",
    skills: { technik: 92, athletik: 94, mental: 86, erfolge: 89, konstanz: 91, einfluss: 80 },
  },
  {
    id: "tanaka-hiro",
    name: "Hiro Tanaka",
    sport: "Schwimmen",
    country: "Japan",
    skills: { technik: 95, athletik: 91, mental: 84, erfolge: 86, konstanz: 93, einfluss: 77 },
  },
  {
    id: "vogel-jonas",
    name: "Jonas Vogel",
    sport: "Leichtathletik",
    country: "Deutschland",
    skills: { technik: 88, athletik: 97, mental: 89, erfolge: 85, konstanz: 82, einfluss: 79 },
  },
  {
    id: "adebayo-zuri",
    name: "Zuri Adebayo",
    sport: "Leichtathletik",
    country: "Nigeria",
    skills: { technik: 87, athletik: 98, mental: 90, erfolge: 91, konstanz: 86, einfluss: 88 },
  },
  {
    id: "hofer-mira",
    name: "Mira Hofer",
    sport: "Ski Alpin",
    country: "Österreich",
    skills: { technik: 94, athletik: 89, mental: 93, erfolge: 90, konstanz: 87, einfluss: 85 },
  },
  {
    id: "dubois-luc",
    name: "Luc Dubois",
    sport: "Ski Alpin",
    country: "Frankreich",
    skills: { technik: 90, athletik: 87, mental: 85, erfolge: 84, konstanz: 88, einfluss: 76 },
  },
  {
    id: "santos-rita",
    name: "Rita Santos",
    sport: "Volleyball",
    country: "Brasilien",
    skills: { technik: 91, athletik: 90, mental: 88, erfolge: 86, konstanz: 89, einfluss: 83 },
  },
  {
    id: "kowalski-pawel",
    name: "Paweł Kowalski",
    sport: "Volleyball",
    country: "Polen",
    skills: { technik: 88, athletik: 92, mental: 86, erfolge: 82, konstanz: 85, einfluss: 75 },
  },
  {
    id: "nguyen-linh",
    name: "Linh Nguyen",
    sport: "Badminton",
    country: "Vietnam",
    skills: { technik: 96, athletik: 88, mental: 87, erfolge: 84, konstanz: 90, einfluss: 72 },
  },
  {
    id: "andersson-erik",
    name: "Erik Andersson",
    sport: "Eishockey",
    country: "Schweden",
    club: "HV71",
    skills: { technik: 89, athletik: 91, mental: 90, erfolge: 83, konstanz: 86, einfluss: 81 },
  },
  {
    id: "schneider-tom",
    name: "Tom Schneider",
    sport: "Eishockey",
    country: "Schweiz",
    club: "ZSC Lions",
    skills: { technik: 85, athletik: 87, mental: 84, erfolge: 78, konstanz: 88, einfluss: 70 },
  },
  {
    id: "garcia-ines",
    name: "Inés García",
    sport: "Radsport",
    country: "Spanien",
    skills: { technik: 87, athletik: 95, mental: 92, erfolge: 88, konstanz: 90, einfluss: 82 },
  },
  {
    id: "vanbeek-joost",
    name: "Joost van Beek",
    sport: "Radsport",
    country: "Niederlande",
    skills: { technik: 84, athletik: 93, mental: 86, erfolge: 80, konstanz: 87, einfluss: 73 },
  },
  {
    id: "oka-amina",
    name: "Amina Oka",
    sport: "Boxen",
    country: "Frankreich",
    skills: { technik: 90, athletik: 92, mental: 96, erfolge: 87, konstanz: 85, einfluss: 89 },
  },
  {
    id: "petrov-ivan",
    name: "Ivan Petrov",
    sport: "Boxen",
    country: "Bulgarien",
    skills: { technik: 86, athletik: 90, mental: 91, erfolge: 81, konstanz: 83, einfluss: 74 },
  },
  {
    id: "kim-soo",
    name: "Soo-jin Kim",
    sport: "Turnen",
    country: "Südkorea",
    skills: { technik: 98, athletik: 93, mental: 89, erfolge: 90, konstanz: 92, einfluss: 80 },
  },
  {
    id: "bianchi-giulia",
    name: "Giulia Bianchi",
    sport: "Turnen",
    country: "Italien",
    skills: { technik: 95, athletik: 90, mental: 87, erfolge: 85, konstanz: 88, einfluss: 76 },
  },
  {
    id: "hassan-omar",
    name: "Omar Hassan",
    sport: "Handball",
    country: "Ägypten",
    skills: { technik: 88, athletik: 91, mental: 87, erfolge: 84, konstanz: 86, einfluss: 79 },
  },
  {
    id: "weiss-clara",
    name: "Clara Weiß",
    sport: "Handball",
    country: "Deutschland",
    club: "Thüringer HC",
    skills: { technik: 90, athletik: 86, mental: 89, erfolge: 88, konstanz: 91, einfluss: 83 },
  },
  {
    id: "fernandez-diego",
    name: "Diego Fernández",
    sport: "Fußball",
    country: "Argentinien",
    club: "Boca Juniors",
    skills: { technik: 92, athletik: 85, mental: 88, erfolge: 86, konstanz: 84, einfluss: 87 },
  },
  {
    id: "larsson-freja",
    name: "Freja Larsson",
    sport: "Ski Alpin",
    country: "Schweden",
    skills: { technik: 86, athletik: 88, mental: 84, erfolge: 76, konstanz: 85, einfluss: 68 },
  },
  {
    id: "moreau-elise",
    name: "Élise Moreau",
    sport: "Leichtathletik",
    country: "Frankreich",
    skills: { technik: 85, athletik: 92, mental: 83, erfolge: 77, konstanz: 84, einfluss: 71 },
  },
]

export type RankedAthlete = Athlete & {
  score: number
  rank: number
  tier: ReturnType<typeof scoreTier>
}

export function rankAthletes(
  list: Athlete[] = athletes,
  sortSkill?: SkillKey | "gesamt"
): RankedAthlete[] {
  const scored = list.map((athlete) => {
    const score =
      sortSkill && sortSkill !== "gesamt"
        ? athlete.skills[sortSkill]
        : overallScore(athlete.skills)
    return {
      ...athlete,
      score,
      tier: scoreTier(overallScore(athlete.skills)),
      rank: 0,
    }
  })

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return a.name.localeCompare(b.name, "de")
  })

  return scored.map((athlete, index) => ({ ...athlete, rank: index + 1 }))
}

export function uniqueSports(list: Athlete[] = athletes): string[] {
  return [...new Set(list.map((athlete) => athlete.sport))].sort((a, b) =>
    a.localeCompare(b, "de")
  )
}
