/**
 * Sport-specific craft profiles (technique / style dimensions).
 * Derived from open Peak/Current/Icon signals — not shot-tracking telemetry.
 * Shown on athlete cards; does not feed Peak, Current, or Sports Icon.
 */

import type { Athlete } from "@/lib/athletes"

export type CraftSkill = {
  key: string
  label: string
  score: number
  note: string
}

type SkillBag = {
  standing: number
  majors: number
  accolades: number
  longevity: number
  form: number
  brand: number
  notability: number
}

type CraftDef = {
  key: string
  label: string
  note: string
  weight: (s: SkillBag) => Array<[number, number]>
}

function clampScore(value: number): number {
  return Math.min(100, Math.max(1, Math.round(value)))
}

function weighted(parts: Array<[number, number]>): number {
  let sum = 0
  let w = 0
  for (const [value, weight] of parts) {
    sum += value * weight
    w += weight
  }
  return clampScore(sum / (w || 1))
}

/** Small stable personality offset so profiles aren't identical clones. */
function spice(athleteId: string, key: string, base: number): number {
  let h = 0
  const seed = `${athleteId}:${key}`
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  const delta = (h % 11) - 5 // -5..+5
  return clampScore(base + delta)
}

function bag(athlete: Athlete): SkillBag {
  return {
    standing: athlete.skills.standing,
    majors: athlete.skills.majors,
    accolades: athlete.skills.accolades,
    longevity: athlete.skills.longevity,
    form: athlete.currentSkills?.form ?? athlete.skills.standing,
    brand: athlete.skills.brand,
    notability: athlete.skills.notability,
  }
}

const TENNIS: CraftDef[] = [
  {
    key: "serve",
    label: "Serve",
    note: "Proxy from peak standing, majors, and form (big-point first-strike).",
    weight: (s) => [
      [s.standing, 0.4],
      [s.majors, 0.35],
      [s.form, 0.25],
    ],
  },
  {
    key: "forehand",
    label: "Forehand",
    note: "Proxy from majors + standing + accolades (primary weapon).",
    weight: (s) => [
      [s.majors, 0.4],
      [s.standing, 0.35],
      [s.accolades, 0.25],
    ],
  },
  {
    key: "backhand",
    label: "Backhand",
    note: "Proxy from longevity + standing (rally consistency).",
    weight: (s) => [
      [s.longevity, 0.4],
      [s.standing, 0.35],
      [s.majors, 0.25],
    ],
  },
  {
    key: "volley",
    label: "Volley",
    note: "Proxy from standing + longevity + accolades (net / transition game).",
    weight: (s) => [
      [s.standing, 0.35],
      [s.longevity, 0.35],
      [s.accolades, 0.3],
    ],
  },
  {
    key: "court_sense",
    label: "Court Sense",
    note: "Proxy from standing + longevity + form (reading patterns).",
    weight: (s) => [
      [s.standing, 0.35],
      [s.longevity, 0.35],
      [s.form, 0.3],
    ],
  },
  {
    key: "tactics",
    label: "Tactics",
    note: "Proxy from majors + accolades + standing (match construction).",
    weight: (s) => [
      [s.majors, 0.5],
      [s.accolades, 0.25],
      [s.standing, 0.25],
    ],
  },
  {
    key: "nerves",
    label: "Nerves",
    note: "Proxy from majors + peak standing + form (clutch under pressure).",
    weight: (s) => [
      [s.majors, 0.55],
      [s.standing, 0.3],
      [s.form, 0.15],
    ],
  },
]

const FOOTBALL: CraftDef[] = [
  {
    key: "right_foot",
    label: "Right Foot",
    note: "Proxy for preferred-side striking quality (standing + majors + form).",
    weight: (s) => [
      [s.standing, 0.4],
      [s.majors, 0.35],
      [s.form, 0.25],
    ],
  },
  {
    key: "left_foot",
    label: "Left Foot",
    note: "Proxy for weak-/second-foot quality (longevity + standing + accolades).",
    weight: (s) => [
      [s.longevity, 0.4],
      [s.standing, 0.35],
      [s.accolades, 0.25],
    ],
  },
  {
    key: "passing",
    label: "Passing",
    note: "Proxy from longevity + standing + accolades (distribution).",
    weight: (s) => [
      [s.longevity, 0.4],
      [s.standing, 0.35],
      [s.accolades, 0.25],
    ],
  },
  {
    key: "shot",
    label: "Shot",
    note: "Proxy for striking power / shot technique (standing + form + majors).",
    weight: (s) => [
      [s.standing, 0.4],
      [s.form, 0.35],
      [s.majors, 0.25],
    ],
  },
  {
    key: "finishing",
    label: "Finishing",
    note: "Proxy for box composure / conversion (majors + standing + form).",
    weight: (s) => [
      [s.majors, 0.45],
      [s.standing, 0.35],
      [s.form, 0.2],
    ],
  },
  {
    key: "positioning",
    label: "Positioning",
    note: "Proxy for Stellungsspiel — reading space (longevity + standing + majors).",
    weight: (s) => [
      [s.longevity, 0.4],
      [s.standing, 0.35],
      [s.majors, 0.25],
    ],
  },
  {
    key: "heading",
    label: "Heading",
    note: "Proxy for aerial presence (longevity + form + standing).",
    weight: (s) => [
      [s.longevity, 0.4],
      [s.form, 0.35],
      [s.standing, 0.25],
    ],
  },
  {
    key: "dribbling",
    label: "Dribbling",
    note: "Proxy for 1v1 / ball-carrying (form + standing + majors).",
    weight: (s) => [
      [s.form, 0.4],
      [s.standing, 0.35],
      [s.majors, 0.25],
    ],
  },
  {
    key: "tackling",
    label: "Tackling",
    note: "Proxy for defensive duel work (longevity + standing + accolades).",
    weight: (s) => [
      [s.longevity, 0.45],
      [s.standing, 0.35],
      [s.accolades, 0.2],
    ],
  },
  {
    key: "pace",
    label: "Pace",
    note: "Proxy for speed / acceleration curve (form + standing).",
    weight: (s) => [
      [s.form, 0.55],
      [s.standing, 0.3],
      [s.longevity, 0.15],
    ],
  },
]

const BASKETBALL: CraftDef[] = [
  {
    key: "scoring",
    label: "Scoring",
    note: "Proxy from majors + standing + form.",
    weight: (s) => [
      [s.majors, 0.4],
      [s.standing, 0.35],
      [s.form, 0.25],
    ],
  },
  {
    key: "playmaking",
    label: "Playmaking",
    note: "Proxy from standing + longevity + accolades.",
    weight: (s) => [
      [s.standing, 0.4],
      [s.longevity, 0.35],
      [s.accolades, 0.25],
    ],
  },
  {
    key: "defense",
    label: "Defense",
    note: "Proxy from longevity + standing + majors.",
    weight: (s) => [
      [s.longevity, 0.4],
      [s.standing, 0.35],
      [s.majors, 0.25],
    ],
  },
  {
    key: "rebounding",
    label: "Rebounding",
    note: "Proxy from longevity + form + standing.",
    weight: (s) => [
      [s.longevity, 0.4],
      [s.form, 0.35],
      [s.standing, 0.25],
    ],
  },
  {
    key: "athleticism",
    label: "Athleticism",
    note: "Proxy from form + standing.",
    weight: (s) => [
      [s.form, 0.55],
      [s.standing, 0.3],
      [s.longevity, 0.15],
    ],
  },
  {
    key: "basketball_iq",
    label: "Basketball IQ",
    note: "Proxy from majors + standing + longevity.",
    weight: (s) => [
      [s.majors, 0.4],
      [s.standing, 0.35],
      [s.longevity, 0.25],
    ],
  },
  {
    key: "clutch",
    label: "Clutch",
    note: "Proxy from majors + standing + form.",
    weight: (s) => [
      [s.majors, 0.55],
      [s.standing, 0.3],
      [s.form, 0.15],
    ],
  },
]

const FORMULA_1: CraftDef[] = [
  {
    key: "pace",
    label: "Pace",
    note: "Proxy from standing + form (raw speed).",
    weight: (s) => [
      [s.standing, 0.5],
      [s.form, 0.35],
      [s.majors, 0.15],
    ],
  },
  {
    key: "racecraft",
    label: "Racecraft",
    note: "Proxy from majors + standing + longevity.",
    weight: (s) => [
      [s.majors, 0.4],
      [s.standing, 0.35],
      [s.longevity, 0.25],
    ],
  },
  {
    key: "consistency",
    label: "Consistency",
    note: "Proxy from longevity + standing.",
    weight: (s) => [
      [s.longevity, 0.5],
      [s.standing, 0.35],
      [s.accolades, 0.15],
    ],
  },
  {
    key: "wet_weather",
    label: "Wet Weather",
    note: "Proxy from majors + form + standing.",
    weight: (s) => [
      [s.majors, 0.4],
      [s.form, 0.3],
      [s.standing, 0.3],
    ],
  },
  {
    key: "starts",
    label: "Starts",
    note: "Proxy from form + standing + majors.",
    weight: (s) => [
      [s.form, 0.4],
      [s.standing, 0.35],
      [s.majors, 0.25],
    ],
  },
  {
    key: "strategy",
    label: "Strategy",
    note: "Proxy from longevity + majors + accolades.",
    weight: (s) => [
      [s.longevity, 0.4],
      [s.majors, 0.35],
      [s.accolades, 0.25],
    ],
  },
  {
    key: "pressure",
    label: "Pressure",
    note: "Proxy from majors + standing + form.",
    weight: (s) => [
      [s.majors, 0.5],
      [s.standing, 0.3],
      [s.form, 0.2],
    ],
  },
]

const DEFAULT_CRAFT: CraftDef[] = [
  {
    key: "technique",
    label: "Technique",
    note: "Proxy from majors + standing.",
    weight: (s) => [
      [s.majors, 0.45],
      [s.standing, 0.35],
      [s.accolades, 0.2],
    ],
  },
  {
    key: "power",
    label: "Power",
    note: "Proxy from standing + form.",
    weight: (s) => [
      [s.standing, 0.45],
      [s.form, 0.4],
      [s.majors, 0.15],
    ],
  },
  {
    key: "endurance",
    label: "Endurance",
    note: "Proxy from longevity + form.",
    weight: (s) => [
      [s.longevity, 0.55],
      [s.form, 0.3],
      [s.standing, 0.15],
    ],
  },
  {
    key: "agility",
    label: "Agility",
    note: "Proxy from form + standing.",
    weight: (s) => [
      [s.form, 0.5],
      [s.standing, 0.35],
      [s.longevity, 0.15],
    ],
  },
  {
    key: "game_sense",
    label: "Game Sense",
    note: "Proxy from standing + longevity + majors.",
    weight: (s) => [
      [s.standing, 0.35],
      [s.longevity, 0.35],
      [s.majors, 0.3],
    ],
  },
  {
    key: "tactics",
    label: "Tactics",
    note: "Proxy from majors + accolades + standing.",
    weight: (s) => [
      [s.majors, 0.45],
      [s.accolades, 0.3],
      [s.standing, 0.25],
    ],
  },
  {
    key: "composure",
    label: "Composure",
    note: "Proxy from majors + standing + form.",
    weight: (s) => [
      [s.majors, 0.5],
      [s.standing, 0.3],
      [s.form, 0.2],
    ],
  },
]

const BY_SPORT: Record<string, CraftDef[]> = {
  Tennis: TENNIS,
  Football: FOOTBALL,
  Basketball: BASKETBALL,
  "Formula 1": FORMULA_1,
}

export function craftSchemaForSport(sport: string): CraftDef[] {
  return BY_SPORT[sport] || DEFAULT_CRAFT
}

export function getSportCraft(athlete: Athlete): CraftSkill[] {
  const defs = craftSchemaForSport(athlete.sport)
  const s = bag(athlete)
  return defs.map((def) => {
    const base = weighted(def.weight(s))
    return {
      key: def.key,
      label: def.label,
      score: spice(athlete.id, def.key, base),
      note: def.note,
    }
  })
}

export const CRAFT_DISCLAIMER =
  "Sport craft is a modeled style profile from open ranking/title signals — not match telemetry or coaching grades. It never feeds Peak, Current, or Sports Icon."
