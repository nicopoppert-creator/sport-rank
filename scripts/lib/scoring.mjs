/**
 * Shared Field Index scoring.
 * Peak / Current = pure sporting factors only.
 * Sports Icon = brand power, popularity, reach, cultural staying power.
 */

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const brandCatalogPath = path.join(__dirname, "..", "..", "data", "brand-catalog.json")

let brandCatalogCache = null

export function loadBrandCatalog() {
  if (brandCatalogCache) return brandCatalogCache
  if (!fs.existsSync(brandCatalogPath)) {
    brandCatalogCache = { athletes: {} }
    return brandCatalogCache
  }
  brandCatalogCache = JSON.parse(fs.readFileSync(brandCatalogPath, "utf8"))
  return brandCatalogCache
}

/** Soft proxy when no curated brand entry — capped so mega-brands still win. */
export function brandScoreFor(athleteId, notabilityScore, catalog = loadBrandCatalog()) {
  const entry = catalog?.athletes?.[athleteId]
  if (entry?.brandScore != null) {
    return {
      score: clampScore(entry.brandScore),
      brand: entry.brand || null,
      source: entry.source || "Curated brand catalog",
      curated: true,
    }
  }
  // Sitelinks-only proxy, hard-capped below Jordan-tier brands.
  return {
    score: clampScore(Math.min(58, notabilityScore * 0.62)),
    brand: null,
    source: "No curated brand entry; soft sitelinks proxy (capped below mega-brands)",
    curated: false,
  }
}

export const SPORT_PEAK_AGE = {
  Football: 28,
  Tennis: 26,
  Basketball: 28,
  Athletics: 27,
  Swimming: 24,
  "Alpine Skiing": 27,
  "Formula 1": 30,
  MMA: 30,
  Boxing: 29,
  Cycling: 28,
  Golf: 32,
  Gymnastics: 20,
  Volleyball: 27,
  Handball: 28,
  Cricket: 30,
  Baseball: 28,
  "American Football": 28,
  Rugby: 28,
  "Ice Hockey": 27,
  "Figure Skating": 22,
  Badminton: 26,
  "Table Tennis": 25,
  Judo: 26,
  Diving: 23,
  Biathlon: 28,
  "Cross-Country Skiing": 28,
  NASCAR: 32,
}

/** Typical age when a pro/elite career begins — used when Wikidata has no start year. */
export const SPORT_DEBUT_AGE = {
  Football: 17,
  Tennis: 16,
  Basketball: 19,
  Athletics: 18,
  Swimming: 16,
  "Alpine Skiing": 18,
  "Formula 1": 20,
  MMA: 20,
  Boxing: 19,
  Cycling: 19,
  Golf: 20,
  Gymnastics: 14,
  Volleyball: 18,
  Handball: 18,
  Cricket: 19,
  Baseball: 20,
  "American Football": 21,
  Rugby: 19,
  "Ice Hockey": 19,
  "Figure Skating": 15,
  Badminton: 17,
  "Table Tennis": 16,
  Judo: 18,
  Diving: 16,
  Biathlon: 19,
  "Cross-Country Skiing": 19,
  NASCAR: 21,
}

/**
 * Active career span: start of elite career → retirement (or now if still active).
 * Prefers Wikidata careerStartYear / careerEndYear; otherwise sport debut age + birth.
 */
export function resolveCareerSpan(
  metrics,
  sport,
  nowYear = new Date().getUTCFullYear()
) {
  const debutAge = SPORT_DEBUT_AGE[sport] ?? 18
  const birth = metrics.birthYear
  const start =
    metrics.careerStartYear ??
    (birth != null && Number.isFinite(birth) ? birth + debutAge : null)

  let end = metrics.careerEndYear
  if (end == null) {
    if (metrics.active) end = nowYear
    else if (birth != null && metrics.age != null) end = birth + metrics.age
  }

  let activeCareerYears = 0
  if (start != null && end != null && end >= start) {
    activeCareerYears = Math.max(0, Math.min(40, end - start))
  } else if (metrics.careerYears) {
    // Legacy fallback from older snapshots.
    activeCareerYears = Math.max(0, Math.min(40, metrics.careerYears))
  }

  return {
    careerStartYear: start,
    careerEndYear: end,
    activeCareerYears,
    debutAge,
  }
}

export const FORMULA = {
  overall:
    "Peak and Current are pure sporting indexes (titles, world standing, competitive awards, live form). Sports Icon is a separate cultural score for popularity, reach, and influence — it never feeds Peak or Current.",
  peak:
    "Peak is a weighted sporting career-high: major titles (65%) and peak world standing (35%). Wikidata accolades are shown for context but do not feed Peak (too many honorary / media awards). No Wikipedia fame, sitelinks, or longevity. Peak standing uses Wikidata P1352 when present; otherwise majors + awards only. Sorted by peakScore by default.",
  current:
    "Active athletes only (retired = —). With a live ATP/F1/ESPN feed, Current is mostly that standing (70%) plus soft age-curve form and title pedigree — no pageview nudge and no harsh age ceiling that ignores the live rank. Without a live feed, Current = peak standing × sport age curve. Always capped at Peak.",
  icon:
    "Sports Icon is cultural/commercial weight — not Peak. Brand power (40%, curated catalog e.g. Jordan Brand) leads, then notability/sitelinks (22%), recent pageviews (15%), career longevity (10%), and soft sporting influence (13%). Recent Wikipedia traffic alone cannot outrank the largest athlete brands.",
  normalization:
    "Awards, major points, sitelinks, and pageviews use log1p min-max across the roster. Active career years use linear min-max. Standing uses log rank conversion. Brand uses curated scores (or a capped sitelinks proxy). Longevity blends career length with career level.",
  dimensions: {
    standing:
      "Peak: best Wikidata P1352, else majors + awards (no fame). Current: live rank or age-curved peak standing.",
    accolades:
      "Count of Wikidata award_received (P166) — shown for context; not used in Peak (honorary/media awards would distort pure sport rank).",
    majors:
      "Weighted major titles from curated catalog (FIFA/UEFA/NBA/ATP/IOC/…) and/or Wikidata major-pattern awards. Primary Peak driver (65%).",
    brand:
      "Curated athlete brand / cultural-icon power (Jordan Brand, CR7, …). Missing entries use a soft sitelinks proxy capped below mega-brands.",
    notability: "Wikidata sitelinks — Sports Icon (global recognition).",
    attention:
      "Wikipedia pageviews (~90 days) — Sports Icon only; lower weight so retired mega-brands are not beaten by short-term traffic.",
    longevity:
      "Active career span × level: years from elite debut to retirement (or now if active), weighted with peak standing/majors so a long top-level career beats a long lower-level one.",
  },
}

export function logMinMax(values) {
  const positive = values.map((v) => Math.log1p(Math.max(0, v)))
  const min = Math.min(...positive)
  const max = Math.max(...positive)
  const span = max - min || 1
  return values.map((v) => {
    const norm = (Math.log1p(Math.max(0, v)) - min) / span
    return Math.min(100, Math.max(1, Math.round(1 + norm * 99)))
  })
}

export function linearMinMax(values) {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  return values.map((v) =>
    Math.min(100, Math.max(1, Math.round(1 + ((v - min) / span) * 99)))
  )
}

export function rankToScore(rank, listSize) {
  if (!rank || rank < 1) return null
  const size = Math.max(listSize || 100, rank + 1)
  const score = 100 * (1 - Math.log(rank) / Math.log(size + 1))
  return Math.min(100, Math.max(1, Math.round(score)))
}

export function clampScore(value) {
  return Math.min(100, Math.max(1, Math.round(value)))
}

export function weightedScore(parts) {
  let sum = 0
  let weight = 0
  for (const [value, w] of parts) {
    sum += value * w
    weight += w
  }
  return clampScore(sum / (weight || 1))
}

/**
 * Form factor relative to career prime.
 * ~1.0 near prime, declines after (and is slightly lower while still rising).
 */
export function primeFormFactor(age, sport) {
  if (age == null || !Number.isFinite(age)) return 0.75
  const peakAge = SPORT_PEAK_AGE[sport] ?? 27
  if (age <= peakAge) {
    const t = Math.max(0, Math.min(1, (age - 18) / Math.max(1, peakAge - 18)))
    return 0.55 + 0.45 * t
  }
  const yearsPast = age - peakAge
  return Math.max(0.28, 1 - yearsPast * 0.055)
}

/**
 * Score one athlete given roster-wide normalized skill arrays.
 */
export function scoreAthlete(athlete, index, norms) {
  const {
    awardScores,
    majorScores,
    notabilityScores,
    attentionScores,
    careerYearScores,
  } = norms

  const metrics = athlete.metrics
  const span = resolveCareerSpan(metrics, athlete.sport)
  const currentStandingFromRank = rankToScore(
    metrics.worldRank,
    metrics.rankListSize
  )
  const peakStandingFromRank = rankToScore(
    metrics.peakWorldRank,
    Math.max(metrics.rankListSize || 0, 500)
  )

  // Standing proxy without fame: majors + competitive awards only.
  const blendedStanding = clampScore(
    majorScores[index] * 0.7 + awardScores[index] * 0.3
  )
  const peakStanding = peakStandingFromRank ?? blendedStanding
  const formFactor = primeFormFactor(metrics.age, athlete.sport)
  const peakAge = SPORT_PEAK_AGE[athlete.sport] ?? 27

  const brand = brandScoreFor(athlete.id, notabilityScores[index], norms.brandCatalog)

  // Longevity = how long they competed at a high level (not "years since turning 18").
  const careerLevel = clampScore(
    peakStanding * 0.55 + majorScores[index] * 0.45
  )
  const longevity = weightedScore([
    [careerYearScores[index], 0.55],
    [careerLevel, 0.45],
  ])

  const skills = {
    standing: peakStanding,
    accolades: awardScores[index],
    majors: majorScores[index],
    brand: brand.score,
    notability: notabilityScores[index],
    attention: attentionScores[index],
    longevity,
  }

  // Pure sporting Peak — majors + standing only.
  // Accolades stay in the skill bars but stay out of Peak (honorary awards skew it).
  const peakScore = weightedScore([
    [peakStanding, 0.35],
    [majorScores[index], 0.65],
  ])

  // Sports Icon — brand first, then recognition; pageviews cannot bury Jordan-tier brands.
  const iconScore = weightedScore([
    [brand.score, 0.4],
    [notabilityScores[index], 0.22],
    [attentionScores[index], 0.15],
    [longevity, 0.1],
    [majorScores[index], 0.08],
    [peakStanding, 0.05],
  ])

  const sportPedigree = clampScore(
    awardScores[index] * 0.35 + majorScores[index] * 0.65
  )

  let currentStanding
  let standingMeta
  const hasLiveRank = currentStandingFromRank != null
  if (hasLiveRank) {
    currentStanding = currentStandingFromRank
    standingMeta = {
      metric: "current_world_rank",
      value: metrics.worldRank,
      source: metrics.worldRankSource,
    }
  } else {
    currentStanding = clampScore(peakStanding * formFactor)
    standingMeta = {
      metric: "age_curve_from_peak",
      value: Number(formFactor.toFixed(3)),
      source: `No live ranking feed; current standing = peak standing × sport age curve (prime ≈ ${peakAge}).`,
    }
  }

  const currentForm = clampScore(100 * formFactor)
  const currentPedigree = clampScore(
    sportPedigree * (0.55 + 0.45 * formFactor)
  )

  const currentSkills = metrics.active
    ? {
        standing: currentStanding,
        form: currentForm,
        pedigree: currentPedigree,
      }
    : null

  let currentScore = null
  if (currentSkills) {
    if (hasLiveRank) {
      // Live feeds are sporting reality — do not crush #12 with an age ceiling.
      currentScore = weightedScore([
        [currentStanding, 0.7],
        [currentForm, 0.15],
        [currentPedigree, 0.15],
      ])
      currentScore = Math.min(currentScore, peakScore)
    } else {
      currentScore = weightedScore([
        [currentStanding, 0.45],
        [currentForm, 0.3],
        [currentPedigree, 0.25],
      ])
      if (metrics.age != null && metrics.age > peakAge + 1) {
        const ceiling = Math.max(
          1,
          Math.round(peakScore * Math.min(0.97, formFactor + 0.08))
        )
        currentScore = Math.min(currentScore, ceiling, peakScore - 1)
      } else {
        currentScore = Math.min(currentScore, peakScore)
      }
    }
  }

  const skillMeta = {
    standing: peakStandingFromRank
      ? {
          metric: "peak_world_rank",
          value: metrics.peakWorldRank,
          source: metrics.peakWorldRankSource,
        }
      : {
          metric: "blended_standing_proxy",
          value: blendedStanding,
          source:
            "No Wikidata peak ranking (P1352); standing blends majors + awards (70/30) — no fame/sitelinks.",
        },
    accolades: {
      metric: "wikidata_award_count",
      value: metrics.awardCount,
      source: "Wikidata P166 (award received), CC0 — low Peak weight",
    },
    majors: {
      metric: "major_title_points",
      value: metrics.majorPoints,
      source:
        metrics.catalogMajorCount > 0
          ? `Curated title catalog (${metrics.catalogMajorCount} titles, weighted) supplemented by Wikidata majors (${metrics.wikidataMajorCount})`
          : "Wikidata P166 labels matched to major-title patterns",
    },
    brand: {
      metric: brand.curated ? "curated_brand_score" : "brand_proxy",
      value: brand.brand || brand.score,
      source: brand.source,
    },
    notability: {
      metric: "wikidata_sitelinks",
      value: metrics.sitelinks,
      source: "Wikidata sitelinks — Sports Icon only",
    },
    attention: {
      metric: "wikipedia_pageviews_90d",
      value: metrics.pageviews90d,
      source:
        "Wikimedia Pageviews API — Sports Icon only; lower weight than brand power",
    },
    longevity: {
      metric: "active_career_years_x_level",
      value: span.activeCareerYears,
      source:
        span.careerStartYear != null && span.careerEndYear != null
          ? `Active career ${span.careerStartYear}–${span.careerEndYear} (${span.activeCareerYears} yrs) × level from peak standing/majors`
          : `Active career ~${span.activeCareerYears} yrs (debut age ≈ ${span.debutAge}) × level from peak standing/majors`,
    },
  }

  return {
    skills,
    skillMeta,
    score: peakScore,
    peakScore,
    iconScore,
    currentScore,
    currentSkills,
    currentStandingMeta: metrics.active ? standingMeta : null,
    active: metrics.active,
    statusReason: metrics.statusReason,
    metrics: {
      ...metrics,
      careerStartYear: span.careerStartYear,
      careerEndYear: metrics.careerEndYear ?? (metrics.active ? null : span.careerEndYear),
      careerYears: span.activeCareerYears,
      activeCareerYears: span.activeCareerYears,
      careerLevel,
      primeAge: peakAge,
      formFactor: Number(formFactor.toFixed(3)),
      brandScore: brand.score,
      brandName: brand.brand,
    },
  }
}

export function scoreRoster(athletes) {
  const spans = athletes.map((a) => resolveCareerSpan(a.metrics, a.sport))
  const norms = {
    awardScores: logMinMax(athletes.map((a) => a.metrics.awardCount)),
    majorScores: logMinMax(athletes.map((a) => a.metrics.majorPoints)),
    notabilityScores: logMinMax(athletes.map((a) => a.metrics.sitelinks)),
    attentionScores: logMinMax(athletes.map((a) => a.metrics.pageviews90d)),
    careerYearScores: linearMinMax(spans.map((s) => s.activeCareerYears)),
    brandCatalog: loadBrandCatalog(),
  }

  return athletes.map((athlete, index) => {
    const scored = scoreAthlete(athlete, index, norms)
    return {
      ...athlete,
      metrics: scored.metrics,
      skills: scored.skills,
      skillMeta: scored.skillMeta,
      score: scored.score,
      peakScore: scored.peakScore,
      iconScore: scored.iconScore,
      currentScore: scored.currentScore,
      currentSkills: scored.currentSkills,
      currentStandingMeta: scored.currentStandingMeta,
      active: scored.active,
      statusReason: scored.statusReason,
    }
  })
}
