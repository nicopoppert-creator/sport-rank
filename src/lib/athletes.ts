export type SkillKey =
  | "technique"
  | "athleticism"
  | "mentality"
  | "achievements"
  | "consistency"
  | "influence"

export type Athlete = {
  id: string
  name: string
  sport: string
  country: string
  club?: string
  skills: Record<SkillKey, number>
}

export const SKILL_LABELS: Record<SkillKey, string> = {
  technique: "Technique",
  athleticism: "Athleticism",
  mentality: "Mentality",
  achievements: "Achievements",
  consistency: "Consistency",
  influence: "Influence",
}

export const SKILL_KEYS = Object.keys(SKILL_LABELS) as SkillKey[]

/** Average of all skills, rounded and clamped to 1–100. */
export function overallScore(skills: Record<SkillKey, number>): number {
  const values = SKILL_KEYS.map((key) => skills[key])
  const avg = values.reduce((sum, value) => sum + value, 0) / values.length
  return Math.min(100, Math.max(1, Math.round(avg)))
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

/**
 * Real, well-known athletes. Skill scores are illustrative sample ratings
 * for this demo ranking — not official stats or objective truth.
 */
export const athletes: Athlete[] = [
  // Football / Soccer
  {
    id: "messi",
    name: "Lionel Messi",
    sport: "Football",
    country: "Argentina",
    club: "Inter Miami",
    skills: { technique: 99, athleticism: 86, mentality: 96, achievements: 99, consistency: 97, influence: 99 },
  },
  {
    id: "ronaldo",
    name: "Cristiano Ronaldo",
    sport: "Football",
    country: "Portugal",
    club: "Al Nassr",
    skills: { technique: 92, athleticism: 94, mentality: 98, achievements: 98, consistency: 94, influence: 98 },
  },
  {
    id: "mbappe",
    name: "Kylian Mbappé",
    sport: "Football",
    country: "France",
    club: "Real Madrid",
    skills: { technique: 91, athleticism: 97, mentality: 90, achievements: 90, consistency: 88, influence: 92 },
  },
  {
    id: "haaland",
    name: "Erling Haaland",
    sport: "Football",
    country: "Norway",
    club: "Manchester City",
    skills: { technique: 86, athleticism: 96, mentality: 91, achievements: 89, consistency: 90, influence: 88 },
  },
  {
    id: "putellas",
    name: "Alexia Putellas",
    sport: "Football",
    country: "Spain",
    club: "FC Barcelona",
    skills: { technique: 95, athleticism: 88, mentality: 93, achievements: 92, consistency: 91, influence: 90 },
  },
  {
    id: "bonmati",
    name: "Aitana Bonmatí",
    sport: "Football",
    country: "Spain",
    club: "FC Barcelona",
    skills: { technique: 96, athleticism: 89, mentality: 92, achievements: 93, consistency: 92, influence: 89 },
  },
  {
    id: "saliba",
    name: "William Saliba",
    sport: "Football",
    country: "France",
    club: "Arsenal",
    skills: { technique: 88, athleticism: 90, mentality: 87, achievements: 78, consistency: 89, influence: 76 },
  },
  {
    id: "bellingham",
    name: "Jude Bellingham",
    sport: "Football",
    country: "England",
    club: "Real Madrid",
    skills: { technique: 90, athleticism: 91, mentality: 93, achievements: 86, consistency: 88, influence: 90 },
  },
  {
    id: "yamal",
    name: "Lamine Yamal",
    sport: "Football",
    country: "Spain",
    club: "FC Barcelona",
    skills: { technique: 94, athleticism: 88, mentality: 86, achievements: 80, consistency: 84, influence: 87 },
  },
  {
    id: "neymar",
    name: "Neymar Jr",
    sport: "Football",
    country: "Brazil",
    club: "Santos",
    skills: { technique: 97, athleticism: 88, mentality: 82, achievements: 88, consistency: 74, influence: 93 },
  },

  // Tennis
  {
    id: "djokovic",
    name: "Novak Djokovic",
    sport: "Tennis",
    country: "Serbia",
    skills: { technique: 96, athleticism: 93, mentality: 99, achievements: 99, consistency: 96, influence: 95 },
  },
  {
    id: "alcaraz",
    name: "Carlos Alcaraz",
    sport: "Tennis",
    country: "Spain",
    skills: { technique: 94, athleticism: 96, mentality: 92, achievements: 90, consistency: 88, influence: 91 },
  },
  {
    id: "sinner",
    name: "Jannik Sinner",
    sport: "Tennis",
    country: "Italy",
    skills: { technique: 93, athleticism: 91, mentality: 94, achievements: 89, consistency: 92, influence: 88 },
  },
  {
    id: "swiatek",
    name: "Iga Świątek",
    sport: "Tennis",
    country: "Poland",
    skills: { technique: 93, athleticism: 92, mentality: 95, achievements: 92, consistency: 91, influence: 90 },
  },
  {
    id: "gauff",
    name: "Coco Gauff",
    sport: "Tennis",
    country: "USA",
    skills: { technique: 89, athleticism: 91, mentality: 90, achievements: 86, consistency: 87, influence: 88 },
  },
  {
    id: "sabalenka",
    name: "Aryna Sabalenka",
    sport: "Tennis",
    country: "Belarus",
    skills: { technique: 90, athleticism: 93, mentality: 88, achievements: 88, consistency: 85, influence: 86 },
  },
  {
    id: "federer",
    name: "Roger Federer",
    sport: "Tennis",
    country: "Switzerland",
    skills: { technique: 99, athleticism: 88, mentality: 94, achievements: 98, consistency: 95, influence: 99 },
  },
  {
    id: "serena",
    name: "Serena Williams",
    sport: "Tennis",
    country: "USA",
    skills: { technique: 94, athleticism: 95, mentality: 98, achievements: 99, consistency: 90, influence: 99 },
  },

  // Basketball
  {
    id: "jokic",
    name: "Nikola Jokić",
    sport: "Basketball",
    country: "Serbia",
    club: "Denver Nuggets",
    skills: { technique: 97, athleticism: 84, mentality: 94, achievements: 93, consistency: 95, influence: 92 },
  },
  {
    id: "doncic",
    name: "Luka Dončić",
    sport: "Basketball",
    country: "Slovenia",
    club: "Los Angeles Lakers",
    skills: { technique: 96, athleticism: 86, mentality: 91, achievements: 86, consistency: 90, influence: 93 },
  },
  {
    id: "curry",
    name: "Stephen Curry",
    sport: "Basketball",
    country: "USA",
    club: "Golden State Warriors",
    skills: { technique: 99, athleticism: 87, mentality: 93, achievements: 95, consistency: 92, influence: 97 },
  },
  {
    id: "giannis",
    name: "Giannis Antetokounmpo",
    sport: "Basketball",
    country: "Greece",
    club: "Milwaukee Bucks",
    skills: { technique: 90, athleticism: 98, mentality: 92, achievements: 92, consistency: 91, influence: 93 },
  },
  {
    id: "lebron",
    name: "LeBron James",
    sport: "Basketball",
    country: "USA",
    club: "Los Angeles Lakers",
    skills: { technique: 94, athleticism: 93, mentality: 96, achievements: 97, consistency: 94, influence: 99 },
  },
  {
    id: "wembanyama",
    name: "Victor Wembanyama",
    sport: "Basketball",
    country: "France",
    club: "San Antonio Spurs",
    skills: { technique: 91, athleticism: 95, mentality: 88, achievements: 78, consistency: 84, influence: 90 },
  },
  {
    id: "clark",
    name: "Caitlin Clark",
    sport: "Basketball",
    country: "USA",
    club: "Indiana Fever",
    skills: { technique: 93, athleticism: 88, mentality: 90, achievements: 84, consistency: 86, influence: 95 },
  },
  {
    id: "wilson-ajuan",
    name: "A'ja Wilson",
    sport: "Basketball",
    country: "USA",
    club: "Las Vegas Aces",
    skills: { technique: 94, athleticism: 93, mentality: 92, achievements: 91, consistency: 93, influence: 90 },
  },

  // Athletics / Track
  {
    id: "bol",
    name: "Femke Bol",
    sport: "Athletics",
    country: "Netherlands",
    skills: { technique: 95, athleticism: 94, mentality: 92, achievements: 91, consistency: 93, influence: 88 },
  },
  {
    id: "lyles",
    name: "Noah Lyles",
    sport: "Athletics",
    country: "USA",
    skills: { technique: 93, athleticism: 97, mentality: 92, achievements: 91, consistency: 88, influence: 90 },
  },
  {
    id: "fraser-pryce",
    name: "Shelly-Ann Fraser-Pryce",
    sport: "Athletics",
    country: "Jamaica",
    skills: { technique: 95, athleticism: 96, mentality: 94, achievements: 95, consistency: 93, influence: 92 },
  },
  {
    id: "duplantis",
    name: "Armand Duplantis",
    sport: "Athletics",
    country: "Sweden",
    skills: { technique: 98, athleticism: 95, mentality: 93, achievements: 96, consistency: 94, influence: 91 },
  },
  {
    id: "hassan",
    name: "Sifan Hassan",
    sport: "Athletics",
    country: "Netherlands",
    skills: { technique: 92, athleticism: 96, mentality: 97, achievements: 93, consistency: 90, influence: 89 },
  },
  {
    id: "kipchoge",
    name: "Eliud Kipchoge",
    sport: "Athletics",
    country: "Kenya",
    skills: { technique: 94, athleticism: 95, mentality: 99, achievements: 97, consistency: 96, influence: 94 },
  },
  {
    id: "thompson-herah",
    name: "Elaine Thompson-Herah",
    sport: "Athletics",
    country: "Jamaica",
    skills: { technique: 94, athleticism: 97, mentality: 91, achievements: 94, consistency: 89, influence: 88 },
  },
  {
    id: "inhgebrigtsen",
    name: "Jakob Ingebrigtsen",
    sport: "Athletics",
    country: "Norway",
    skills: { technique: 93, athleticism: 94, mentality: 92, achievements: 90, consistency: 91, influence: 87 },
  },

  // Swimming
  {
    id: "phelps",
    name: "Michael Phelps",
    sport: "Swimming",
    country: "USA",
    skills: { technique: 98, athleticism: 96, mentality: 97, achievements: 100, consistency: 95, influence: 98 },
  },
  {
    id: "ledecky",
    name: "Katie Ledecky",
    sport: "Swimming",
    country: "USA",
    skills: { technique: 96, athleticism: 94, mentality: 97, achievements: 97, consistency: 98, influence: 93 },
  },
  {
    id: "dressel",
    name: "Caeleb Dressel",
    sport: "Swimming",
    country: "USA",
    skills: { technique: 95, athleticism: 97, mentality: 90, achievements: 93, consistency: 88, influence: 88 },
  },
  {
    id: "mckeown",
    name: "Kaylee McKeown",
    sport: "Swimming",
    country: "Australia",
    skills: { technique: 95, athleticism: 93, mentality: 91, achievements: 90, consistency: 92, influence: 84 },
  },
  {
    id: "marchand",
    name: "Léon Marchand",
    sport: "Swimming",
    country: "France",
    skills: { technique: 96, athleticism: 95, mentality: 92, achievements: 91, consistency: 90, influence: 89 },
  },
  {
    id: "titmus",
    name: "Ariarne Titmus",
    sport: "Swimming",
    country: "Australia",
    skills: { technique: 94, athleticism: 95, mentality: 93, achievements: 92, consistency: 91, influence: 87 },
  },

  // Alpine skiing / winter
  {
    id: "shiffrin",
    name: "Mikaela Shiffrin",
    sport: "Alpine Skiing",
    country: "USA",
    skills: { technique: 98, athleticism: 93, mentality: 95, achievements: 97, consistency: 94, influence: 93 },
  },
  {
    id: "odermatt",
    name: "Marco Odermatt",
    sport: "Alpine Skiing",
    country: "Switzerland",
    skills: { technique: 95, athleticism: 94, mentality: 92, achievements: 93, consistency: 94, influence: 88 },
  },
  {
    id: "vonn",
    name: "Lindsey Vonn",
    sport: "Alpine Skiing",
    country: "USA",
    skills: { technique: 94, athleticism: 95, mentality: 96, achievements: 95, consistency: 88, influence: 94 },
  },
  {
    id: "kilde",
    name: "Aleksander Aamodt Kilde",
    sport: "Alpine Skiing",
    country: "Norway",
    skills: { technique: 92, athleticism: 93, mentality: 90, achievements: 88, consistency: 87, influence: 82 },
  },

  // Motorsport
  {
    id: "verstappen",
    name: "Max Verstappen",
    sport: "Formula 1",
    country: "Netherlands",
    club: "Red Bull Racing",
    skills: { technique: 97, athleticism: 90, mentality: 96, achievements: 96, consistency: 95, influence: 94 },
  },
  {
    id: "hamilton",
    name: "Lewis Hamilton",
    sport: "Formula 1",
    country: "United Kingdom",
    club: "Ferrari",
    skills: { technique: 96, athleticism: 89, mentality: 95, achievements: 98, consistency: 93, influence: 98 },
  },
  {
    id: "leclerc",
    name: "Charles Leclerc",
    sport: "Formula 1",
    country: "Monaco",
    club: "Ferrari",
    skills: { technique: 94, athleticism: 88, mentality: 89, achievements: 84, consistency: 86, influence: 88 },
  },
  {
    id: "norris",
    name: "Lando Norris",
    sport: "Formula 1",
    country: "United Kingdom",
    club: "McLaren",
    skills: { technique: 93, athleticism: 88, mentality: 90, achievements: 85, consistency: 89, influence: 90 },
  },

  // Combat / combat sports
  {
    id: "mcgregor",
    name: "Conor McGregor",
    sport: "MMA",
    country: "Ireland",
    skills: { technique: 88, athleticism: 90, mentality: 92, achievements: 88, consistency: 72, influence: 97 },
  },
  {
    id: "adesanya",
    name: "Israel Adesanya",
    sport: "MMA",
    country: "Nigeria",
    skills: { technique: 94, athleticism: 91, mentality: 90, achievements: 89, consistency: 86, influence: 88 },
  },
  {
    id: "shevchenko",
    name: "Valentina Shevchenko",
    sport: "MMA",
    country: "Kyrgyzstan",
    skills: { technique: 96, athleticism: 92, mentality: 94, achievements: 92, consistency: 93, influence: 87 },
  },
  {
    id: "canelo",
    name: "Canelo Álvarez",
    sport: "Boxing",
    country: "Mexico",
    skills: { technique: 94, athleticism: 90, mentality: 93, achievements: 94, consistency: 92, influence: 93 },
  },
  {
    id: "usyk",
    name: "Oleksandr Usyk",
    sport: "Boxing",
    country: "Ukraine",
    skills: { technique: 97, athleticism: 91, mentality: 96, achievements: 95, consistency: 94, influence: 91 },
  },
  {
    id: "tyson-fury",
    name: "Tyson Fury",
    sport: "Boxing",
    country: "United Kingdom",
    skills: { technique: 90, athleticism: 88, mentality: 94, achievements: 92, consistency: 85, influence: 92 },
  },

  // Cycling
  {
    id: "pogacar",
    name: "Tadej Pogačar",
    sport: "Cycling",
    country: "Slovenia",
    club: "UAE Team Emirates",
    skills: { technique: 95, athleticism: 97, mentality: 94, achievements: 96, consistency: 93, influence: 92 },
  },
  {
    id: "vingegaard",
    name: "Jonas Vingegaard",
    sport: "Cycling",
    country: "Denmark",
    club: "Visma–Lease a Bike",
    skills: { technique: 93, athleticism: 96, mentality: 95, achievements: 93, consistency: 92, influence: 87 },
  },
  {
    id: "van-vleuten",
    name: "Annemiek van Vleuten",
    sport: "Cycling",
    country: "Netherlands",
    skills: { technique: 94, athleticism: 95, mentality: 96, achievements: 95, consistency: 93, influence: 90 },
  },
  {
    id: "vos",
    name: "Marianne Vos",
    sport: "Cycling",
    country: "Netherlands",
    skills: { technique: 96, athleticism: 93, mentality: 94, achievements: 96, consistency: 94, influence: 91 },
  },

  // Golf
  {
    id: "scheffler",
    name: "Scottie Scheffler",
    sport: "Golf",
    country: "USA",
    skills: { technique: 96, athleticism: 86, mentality: 95, achievements: 94, consistency: 96, influence: 90 },
  },
  {
    id: "rahm",
    name: "Jon Rahm",
    sport: "Golf",
    country: "Spain",
    skills: { technique: 94, athleticism: 87, mentality: 91, achievements: 90, consistency: 88, influence: 88 },
  },
  {
    id: "koepka",
    name: "Brooks Koepka",
    sport: "Golf",
    country: "USA",
    skills: { technique: 92, athleticism: 90, mentality: 96, achievements: 91, consistency: 84, influence: 86 },
  },
  {
    id: "ko",
    name: "Lydia Ko",
    sport: "Golf",
    country: "New Zealand",
    skills: { technique: 95, athleticism: 84, mentality: 93, achievements: 92, consistency: 94, influence: 89 },
  },

  // Gymnastics / combat arts / other
  {
    id: "biles",
    name: "Simone Biles",
    sport: "Gymnastics",
    country: "USA",
    skills: { technique: 100, athleticism: 98, mentality: 95, achievements: 98, consistency: 93, influence: 97 },
  },
  {
    id: "nadia",
    name: "Rebeca Andrade",
    sport: "Gymnastics",
    country: "Brazil",
    skills: { technique: 97, athleticism: 95, mentality: 94, achievements: 92, consistency: 91, influence: 88 },
  },
  {
    id: "ono",
    name: "Daiki Hashimoto",
    sport: "Gymnastics",
    country: "Japan",
    skills: { technique: 97, athleticism: 94, mentality: 91, achievements: 91, consistency: 90, influence: 85 },
  },

  // Volleyball / handball / other team
  {
    id: "egnor",
    name: "Paola Egonu",
    sport: "Volleyball",
    country: "Italy",
    skills: { technique: 94, athleticism: 96, mentality: 91, achievements: 90, consistency: 89, influence: 90 },
  },
  {
    id: "gabi",
    name: "Gabi Guimarães",
    sport: "Volleyball",
    country: "Brazil",
    skills: { technique: 93, athleticism: 92, mentality: 92, achievements: 91, consistency: 90, influence: 88 },
  },
  {
    id: "hansen",
    name: "Mikkel Hansen",
    sport: "Handball",
    country: "Denmark",
    skills: { technique: 96, athleticism: 90, mentality: 93, achievements: 95, consistency: 92, influence: 91 },
  },
  {
    id: "muller-handball",
    name: "Nora Mørk",
    sport: "Handball",
    country: "Norway",
    skills: { technique: 95, athleticism: 89, mentality: 92, achievements: 93, consistency: 90, influence: 87 },
  },

  // Cricket / baseball / american football / rugby
  {
    id: "kohli",
    name: "Virat Kohli",
    sport: "Cricket",
    country: "India",
    skills: { technique: 96, athleticism: 90, mentality: 95, achievements: 94, consistency: 93, influence: 97 },
  },
  {
    id: "babar",
    name: "Babar Azam",
    sport: "Cricket",
    country: "Pakistan",
    skills: { technique: 94, athleticism: 86, mentality: 90, achievements: 85, consistency: 91, influence: 90 },
  },
  {
    id: "ohtani",
    name: "Shohei Ohtani",
    sport: "Baseball",
    country: "Japan",
    club: "Los Angeles Dodgers",
    skills: { technique: 97, athleticism: 96, mentality: 94, achievements: 95, consistency: 92, influence: 96 },
  },
  {
    id: "judge",
    name: "Aaron Judge",
    sport: "Baseball",
    country: "USA",
    club: "New York Yankees",
    skills: { technique: 92, athleticism: 93, mentality: 91, achievements: 90, consistency: 88, influence: 91 },
  },
  {
    id: "mahomes",
    name: "Patrick Mahomes",
    sport: "American Football",
    country: "USA",
    club: "Kansas City Chiefs",
    skills: { technique: 97, athleticism: 91, mentality: 95, achievements: 95, consistency: 92, influence: 96 },
  },
  {
    id: "allen",
    name: "Josh Allen",
    sport: "American Football",
    country: "USA",
    club: "Buffalo Bills",
    skills: { technique: 91, athleticism: 94, mentality: 90, achievements: 84, consistency: 87, influence: 88 },
  },
  {
    id: "dupont",
    name: "Antoine Dupont",
    sport: "Rugby",
    country: "France",
    skills: { technique: 96, athleticism: 94, mentality: 93, achievements: 92, consistency: 91, influence: 92 },
  },
  {
    id: "kolbe",
    name: "Cheslin Kolbe",
    sport: "Rugby",
    country: "South Africa",
    skills: { technique: 93, athleticism: 96, mentality: 90, achievements: 90, consistency: 88, influence: 87 },
  },

  // Ice hockey / skating / more
  {
    id: "mcdavid",
    name: "Connor McDavid",
    sport: "Ice Hockey",
    country: "Canada",
    club: "Edmonton Oilers",
    skills: { technique: 98, athleticism: 97, mentality: 93, achievements: 90, consistency: 94, influence: 93 },
  },
  {
    id: "mackinnon",
    name: "Nathan MacKinnon",
    sport: "Ice Hockey",
    country: "Canada",
    club: "Colorado Avalanche",
    skills: { technique: 95, athleticism: 96, mentality: 92, achievements: 89, consistency: 91, influence: 88 },
  },
  {
    id: "hischier",
    name: "Nico Hischier",
    sport: "Ice Hockey",
    country: "Switzerland",
    club: "New Jersey Devils",
    skills: { technique: 90, athleticism: 89, mentality: 91, achievements: 80, consistency: 88, influence: 82 },
  },
  {
    id: "valieva",
    name: "Kaori Sakamoto",
    sport: "Figure Skating",
    country: "Japan",
    skills: { technique: 96, athleticism: 92, mentality: 93, achievements: 91, consistency: 92, influence: 86 },
  },
  {
    id: "hanyu",
    name: "Yuzuru Hanyu",
    sport: "Figure Skating",
    country: "Japan",
    skills: { technique: 98, athleticism: 93, mentality: 94, achievements: 96, consistency: 92, influence: 95 },
  },

  // Badminton / table tennis / combat olympic
  {
    id: "axelsen",
    name: "Viktor Axelsen",
    sport: "Badminton",
    country: "Denmark",
    skills: { technique: 96, athleticism: 93, mentality: 92, achievements: 93, consistency: 91, influence: 88 },
  },
  {
    id: "tai-tzu-ying",
    name: "Tai Tzu-ying",
    sport: "Badminton",
    country: "Taiwan",
    skills: { technique: 98, athleticism: 90, mentality: 89, achievements: 90, consistency: 88, influence: 89 },
  },
  {
    id: "fan-zhendong",
    name: "Fan Zhendong",
    sport: "Table Tennis",
    country: "China",
    skills: { technique: 98, athleticism: 91, mentality: 93, achievements: 94, consistency: 92, influence: 90 },
  },
  {
    id: "sun-yingsha",
    name: "Sun Yingsha",
    sport: "Table Tennis",
    country: "China",
    skills: { technique: 97, athleticism: 92, mentality: 94, achievements: 93, consistency: 93, influence: 89 },
  },
  {
    id: "jabinet",
    name: "Teddy Riner",
    sport: "Judo",
    country: "France",
    skills: { technique: 96, athleticism: 94, mentality: 95, achievements: 97, consistency: 93, influence: 92 },
  },
  {
    id: "abe",
    name: "Uta Abe",
    sport: "Judo",
    country: "Japan",
    skills: { technique: 97, athleticism: 92, mentality: 94, achievements: 94, consistency: 92, influence: 88 },
  },

  // Rising / broader set
  {
    id: "parra",
    name: "Sydney McLaughlin-Levrone",
    sport: "Athletics",
    country: "USA",
    skills: { technique: 98, athleticism: 97, mentality: 94, achievements: 95, consistency: 94, influence: 90 },
  },
  {
    id: "girmay",
    name: "Biniam Girmay",
    sport: "Cycling",
    country: "Eritrea",
    skills: { technique: 90, athleticism: 93, mentality: 91, achievements: 84, consistency: 86, influence: 88 },
  },
  {
    id: "rashford",
    name: "Marcus Rashford",
    sport: "Football",
    country: "England",
    club: "Manchester United",
    skills: { technique: 87, athleticism: 91, mentality: 84, achievements: 80, consistency: 78, influence: 89 },
  },
  {
    id: "osaka",
    name: "Naomi Osaka",
    sport: "Tennis",
    country: "Japan",
    skills: { technique: 90, athleticism: 91, mentality: 86, achievements: 88, consistency: 80, influence: 94 },
  },
  {
    id: "raducanu",
    name: "Emma Raducanu",
    sport: "Tennis",
    country: "United Kingdom",
    skills: { technique: 88, athleticism: 87, mentality: 85, achievements: 82, consistency: 74, influence: 88 },
  },
  {
    id: "edwards",
    name: "Sabrina Ionescu",
    sport: "Basketball",
    country: "USA",
    club: "New York Liberty",
    skills: { technique: 93, athleticism: 88, mentality: 92, achievements: 88, consistency: 89, influence: 90 },
  },
  {
    id: "ruby-tui",
    name: "Ruby Tui",
    sport: "Rugby",
    country: "New Zealand",
    skills: { technique: 91, athleticism: 92, mentality: 93, achievements: 90, consistency: 89, influence: 91 },
  },
  {
    id: "black-ferns-portia",
    name: "Portia Woodman-Wickliffe",
    sport: "Rugby",
    country: "New Zealand",
    skills: { technique: 94, athleticism: 95, mentality: 92, achievements: 93, consistency: 90, influence: 89 },
  },
  {
    id: "pele",
    name: "Pelé",
    sport: "Football",
    country: "Brazil",
    skills: { technique: 98, athleticism: 92, mentality: 94, achievements: 99, consistency: 95, influence: 100 },
  },
  {
    id: "maradona",
    name: "Diego Maradona",
    sport: "Football",
    country: "Argentina",
    skills: { technique: 99, athleticism: 88, mentality: 93, achievements: 96, consistency: 86, influence: 100 },
  },
  {
    id: "jordan",
    name: "Michael Jordan",
    sport: "Basketball",
    country: "USA",
    club: "Chicago Bulls",
    skills: { technique: 98, athleticism: 97, mentality: 99, achievements: 99, consistency: 96, influence: 100 },
  },
  {
    id: "bolt",
    name: "Usain Bolt",
    sport: "Athletics",
    country: "Jamaica",
    skills: { technique: 96, athleticism: 100, mentality: 94, achievements: 98, consistency: 95, influence: 99 },
  },
  {
    id: "williams-venus",
    name: "Venus Williams",
    sport: "Tennis",
    country: "USA",
    skills: { technique: 92, athleticism: 94, mentality: 95, achievements: 93, consistency: 88, influence: 94 },
  },
  {
    id: "nadal",
    name: "Rafael Nadal",
    sport: "Tennis",
    country: "Spain",
    skills: { technique: 95, athleticism: 96, mentality: 99, achievements: 98, consistency: 94, influence: 97 },
  },
  {
    id: "schumacher",
    name: "Michael Schumacher",
    sport: "Formula 1",
    country: "Germany",
    skills: { technique: 97, athleticism: 90, mentality: 98, achievements: 99, consistency: 95, influence: 97 },
  },
  {
    id: "senna",
    name: "Ayrton Senna",
    sport: "Formula 1",
    country: "Brazil",
    skills: { technique: 99, athleticism: 91, mentality: 98, achievements: 95, consistency: 90, influence: 99 },
  },
  {
    id: "comaneci",
    name: "Nadia Comăneci",
    sport: "Gymnastics",
    country: "Romania",
    skills: { technique: 100, athleticism: 95, mentality: 96, achievements: 98, consistency: 94, influence: 97 },
  },
  {
    id: "ali",
    name: "Muhammad Ali",
    sport: "Boxing",
    country: "USA",
    skills: { technique: 97, athleticism: 95, mentality: 99, achievements: 98, consistency: 93, influence: 100 },
  },
  {
    id: "gretzky",
    name: "Wayne Gretzky",
    sport: "Ice Hockey",
    country: "Canada",
    skills: { technique: 99, athleticism: 88, mentality: 95, achievements: 100, consistency: 97, influence: 99 },
  },
  {
    id: "federer-active-peer",
    name: "Andy Murray",
    sport: "Tennis",
    country: "United Kingdom",
    skills: { technique: 91, athleticism: 89, mentality: 95, achievements: 90, consistency: 87, influence: 90 },
  },
  {
    id: "saka",
    name: "Bukayo Saka",
    sport: "Football",
    country: "England",
    club: "Arsenal",
    skills: { technique: 90, athleticism: 89, mentality: 91, achievements: 82, consistency: 90, influence: 88 },
  },
  {
    id: "palmer",
    name: "Cole Palmer",
    sport: "Football",
    country: "England",
    club: "Chelsea",
    skills: { technique: 91, athleticism: 86, mentality: 88, achievements: 80, consistency: 89, influence: 85 },
  },
  {
    id: "wiegman",
    name: "Sam Kerr",
    sport: "Football",
    country: "Australia",
    club: "Chelsea",
    skills: { technique: 93, athleticism: 92, mentality: 94, achievements: 90, consistency: 88, influence: 91 },
  },
  {
    id: "popov",
    name: "Arman Tsarukyan",
    sport: "MMA",
    country: "Armenia",
    skills: { technique: 91, athleticism: 93, mentality: 90, achievements: 84, consistency: 87, influence: 82 },
  },
  {
    id: "zhang-weili",
    name: "Zhang Weili",
    sport: "MMA",
    country: "China",
    skills: { technique: 93, athleticism: 92, mentality: 94, achievements: 90, consistency: 89, influence: 88 },
  },
  {
    id: "eilish",
    name: "Quinn Hughes",
    sport: "Ice Hockey",
    country: "USA",
    club: "Vancouver Canucks",
    skills: { technique: 94, athleticism: 91, mentality: 90, achievements: 82, consistency: 90, influence: 86 },
  },
]

export type RankedAthlete = Athlete & {
  score: number
  rank: number
  tier: ReturnType<typeof scoreTier>
}

export function rankAthletes(
  list: Athlete[] = athletes,
  sortSkill?: SkillKey | "overall"
): RankedAthlete[] {
  const scored = list.map((athlete) => {
    const score =
      sortSkill && sortSkill !== "overall"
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
    return a.name.localeCompare(b.name, "en")
  })

  return scored.map((athlete, index) => ({ ...athlete, rank: index + 1 }))
}

export function uniqueSports(list: Athlete[] = athletes): string[] {
  return [...new Set(list.map((athlete) => athlete.sport))].sort((a, b) =>
    a.localeCompare(b, "en")
  )
}
