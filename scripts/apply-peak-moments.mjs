/**
 * Re-apply peak year/game onto athletes.generated.json from the title catalog
 * and the rising-star age fallback — without a full Wikidata refresh.
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const generatedPath = path.join(root, "src", "data", "athletes.generated.json")
const catalogPath = path.join(root, "data", "title-catalog.json")

const SPORT_PEAK_AGE = {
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
  Surfing: 27,
  Skateboarding: 24,
  Wrestling: 27,
  Weightlifting: 26,
}

function isGameLikeTitle(title) {
  const t = String(title || "").toLowerCase()
  if (
    /ballon|mvp|golden (boot|ball|shoe|boy)|player of the year|the best|kopa|laureus/.test(
      t
    )
  ) {
    return false
  }
  return /world cup|champions league|olympic|final|wimbledon|us open|french open|australian open|super bowl|stanley cup|nba|world championship|copa |euro|nations league|grand prix|tour de france|giro|vuelta|masters|world series|vuelta/.test(
    t
  )
}

function formatPeakGameLabel(title) {
  const t = String(title || "")
  const low = t.toLowerCase()
  if (low.includes("final")) return t
  if (
    /world cup|champions league|copa |european championship|euro |nba|stanley|super bowl|world series/.test(
      low
    )
  ) {
    return `${t} final`
  }
  if (low.includes("olympic")) return `${t} — Olympic gold-medal event`
  return t
}

function resolvePeak(athlete, catalogEntry) {
  if (catalogEntry?.peakMoment?.year && catalogEntry.peakMoment.game) {
    return {
      year: catalogEntry.peakMoment.year,
      game: catalogEntry.peakMoment.game,
      source: `Curated peak moment (${catalogEntry.peakMoment.source || "title catalog"})`,
    }
  }

  const majors = catalogEntry?.majors || []
  const dated = majors.filter((m) => m.year)
  if (dated.length) {
    const games = dated.filter((m) => isGameLikeTitle(m.title))
    const pool = games.length ? games : dated
    pool.sort((a, b) => (b.weight || 0) - (a.weight || 0) || b.year - a.year)
    const best = pool[0]
    return {
      year: best.year,
      game: formatPeakGameLabel(best.title),
      source: `Title catalog (${best.source})`,
    }
  }

  // Keep existing Wikidata / previously curated peaks if present and not a soft estimate.
  if (
    athlete.peakYear &&
    athlete.peakGame &&
    athlete.peakMomentSource &&
    !/prime-age model|career still rising|Emerging peak/i.test(
      `${athlete.peakMomentSource} ${athlete.peakGame}`
    )
  ) {
    return {
      year: athlete.peakYear,
      game: athlete.peakGame,
      source: athlete.peakMomentSource,
    }
  }

  const birthYear = athlete.metrics?.birthYear
  if (birthYear) {
    const prime = SPORT_PEAK_AGE[athlete.sport] ?? 27
    const currentYear = new Date().getUTCFullYear()
    const modelled = birthYear + prime
    const earliest = birthYear + 16
    if (currentYear >= earliest) {
      const year = Math.min(currentYear, modelled)
      return {
        year,
        game:
          modelled > currentYear
            ? `Emerging peak season (${athlete.sport})`
            : `Estimated prime-age season (${athlete.sport})`,
        source:
          modelled > currentYear
            ? "Derived from birth year + sport prime-age model (career still rising)"
            : "Derived from birth year + sport prime-age model (no dated major found)",
      }
    }
  }

  return { year: null, game: null, source: null }
}

const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"))
const data = JSON.parse(fs.readFileSync(generatedPath, "utf8"))

let filled = 0
let curated = 0
for (const athlete of data.athletes) {
  const entry = catalog.athletes?.[athlete.id]
  const before = athlete.peakYear && athlete.peakGame
  const peak = resolvePeak(athlete, entry)
  athlete.peakYear = peak.year
  athlete.peakGame = peak.game
  athlete.peakMomentSource = peak.source
  if (peak.year && peak.game) {
    if (!before) filled += 1
    if (String(peak.source || "").startsWith("Curated")) curated += 1
  }
}

const missing = data.athletes.filter((a) => !a.peakYear || !a.peakGame).length
fs.writeFileSync(generatedPath, JSON.stringify(data, null, 2) + "\n")
console.log(
  JSON.stringify(
    {
      athletes: data.athletes.length,
      newlyFilled: filled,
      curatedPeaks: curated,
      stillMissing: missing,
    },
    null,
    2
  )
)
