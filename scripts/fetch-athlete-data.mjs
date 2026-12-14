#!/usr/bin/env node
/**
 * Fetch real open-data metrics and compute Field Index scores.
 *
 * Sources:
 * - Wikidata (CC0): awards (P166), birth year (P569), sitelinks, descriptions
 * - Curated major-title catalog (data/title-catalog.json) with explicit sources
 * - English Wikipedia extracts: short athlete bios
 * - Wikimedia Pageviews API: 90-day enwiki article views
 * - Wikimedia Commons ATP singles ranking table (CC0, from ATP Tour)
 * - Jolpica/Ergast F1 API: current driver standings
 * - ESPN Sports Core API: NBA/WNBA PPG leaders + top European/MLS/UCL scorers
 *
 * Scores are relative (log-minmax) within this roster, then mapped to 1–100.
 */

import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, "..")
const cacheDir = path.join(root, "data", "cache")
const outPath = path.join(root, "src", "data", "athletes.generated.json")
const rosterPath = path.join(root, "data", "roster.json")
const titleCatalogPath = path.join(root, "data", "title-catalog.json")

const UA = "FieldIndex/1.0 (open-data ranking demo; https://cursor.com)"

const MAJOR_PATTERNS = [
  /olympic/i,
  /world cup/i,
  /world championship/i,
  /ballon d['’]?or/i,
  /fifa/i,
  /mvp/i,
  /grand slam/i,
  /wimbledon/i,
  /us open/i,
  /french open/i,
  /australian open/i,
  /tour de france/i,
  /giro d['’]?italia/i,
  /vuelta/i,
  /super bowl/i,
  /nba championship|nba finals|nba mvp/i,
  /wnba/i,
  /stanley cup/i,
  /uefa champions league/i,
  /champions league/i,
  /copa am[eé]rica/i,
  /nations league/i,
  /european championship|euro 20/i,
  /premier league/i,
  /la liga|laliga/i,
  /bundesliga/i,
  /serie a/i,
  /ligue 1/i,
  /golden boot|golden ball|golden shoe|kopa trophy|golden boy/i,
  /formula one world champion|world drivers['’]? champion/i,
  /gold medal/i,
  /ballondor/i,
  /laureus/i,
  /champion of the world/i,
  /world player/i,
  /the best fifa/i,
]

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function fetchJson(url, { retries = 4 } = {}) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(url, {
      headers: {
        "User-Agent": UA,
        Accept: "application/json",
      },
    })
    if (res.status === 429 || res.status >= 500) {
      const wait = 15_000 * (attempt + 1)
      console.warn(`Retry ${res.status} in ${wait}ms: ${url}`)
      await sleep(wait)
      continue
    }
    if (!res.ok) {
      const text = await res.text()
      throw new Error(`${res.status} ${url}\n${text.slice(0, 200)}`)
    }
    return res.json()
  }
  throw new Error(`Failed after retries: ${url}`)
}

function cachePath(key) {
  const safe = key.replace(/[^a-zA-Z0-9._-]+/g, "_")
  const name =
    safe.length > 120
      ? `${safe.slice(0, 80)}_${crypto.createHash("sha1").update(key).digest("hex")}`
      : safe
  return path.join(cacheDir, `${name}.json`)
}

async function cached(key, fn, { ttlMs = 1000 * 60 * 60 * 24 * 7 } = {}) {
  fs.mkdirSync(cacheDir, { recursive: true })
  const file = cachePath(key)
  if (fs.existsSync(file)) {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"))
    if (Date.now() - parsed.fetchedAt < ttlMs) return parsed.data
  }
  const data = await fn()
  fs.writeFileSync(file, JSON.stringify({ fetchedAt: Date.now(), data }, null, 2))
  return data
}

function logMinMax(values) {
  const positive = values.map((v) => Math.log1p(Math.max(0, v)))
  const min = Math.min(...positive)
  const max = Math.max(...positive)
  const span = max - min || 1
  return values.map((v) => {
    const norm = (Math.log1p(Math.max(0, v)) - min) / span
    return Math.min(100, Math.max(1, Math.round(1 + norm * 99)))
  })
}

function linearMinMax(values) {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  return values.map((v) =>
    Math.min(100, Math.max(1, Math.round(1 + ((v - min) / span) * 99)))
  )
}

function rankToScore(rank, listSize) {
  if (!rank || rank < 1) return null
  const size = Math.max(listSize || 100, rank + 1)
  const score = 100 * (1 - Math.log(rank) / Math.log(size + 1))
  return Math.min(100, Math.max(1, Math.round(score)))
}

function isMajorAward(label) {
  if (!label) return false
  return MAJOR_PATTERNS.some((re) => re.test(label))
}

function wikiTitleFromSitelinks(sitelinks) {
  return sitelinks?.enwiki?.title || null
}

async function resolveWikidataId(name, sport = "") {
  const url =
    "https://www.wikidata.org/w/api.php?" +
    new URLSearchParams({
      action: "wbsearchentities",
      search: name,
      language: "en",
      format: "json",
      limit: "5",
      type: "item",
      origin: "*",
    })
  const data = await cached(`wd-search-v2-${name}`, async () => {
    await sleep(250)
    return fetchJson(url)
  })
  const hits = data?.search || []
  if (!hits.length) return null
  const sportHints = {
    Football: ["football", "soccer"],
    Tennis: ["tennis"],
    Basketball: ["basketball"],
    Athletics: ["athlet", "sprinter", "runner"],
    Swimming: ["swimmer", "swimming"],
    "Alpine Skiing": ["alpine skier", "ski"],
    "Formula 1": ["racing driver", "formula"],
    MMA: ["mixed martial", "mma"],
    Boxing: ["boxer", "boxing"],
    Cycling: ["cyclist", "cycling"],
    Golf: ["golfer", "golf"],
    Gymnastics: ["gymnast"],
    Volleyball: ["volleyball"],
    Handball: ["handball"],
    Cricket: ["cricket"],
    Baseball: ["baseball"],
    "American Football": ["american football", "football player"],
    Rugby: ["rugby"],
    "Ice Hockey": ["ice hockey", "hockey"],
    "Figure Skating": ["figure skater", "skating"],
    Badminton: ["badminton"],
    "Table Tennis": ["table tennis"],
    Judo: ["judo"],
  }
  const hints = sportHints[sport] || []
  const preferred = hits.find((hit) => {
    const desc = `${hit.description || ""}`.toLowerCase()
    return hints.some((hint) => desc.includes(hint))
  })
  return preferred?.id || hits[0].id
}

async function fetchEntities(ids) {
  const chunks = []
  for (let i = 0; i < ids.length; i += 40) chunks.push(ids.slice(i, i + 40))
  const map = {}
  for (const chunk of chunks) {
    const key = `wd-entities-v3-${chunk.join("-")}`
    const data = await cached(key, async () => {
      await sleep(400)
      const url =
        "https://www.wikidata.org/w/api.php?" +
        new URLSearchParams({
          action: "wbgetentities",
          ids: chunk.join("|"),
          props: "labels|descriptions|claims|sitelinks",
          languages: "en",
          format: "json",
          origin: "*",
        })
      return fetchJson(url)
    })
    Object.assign(map, data.entities || {})
  }
  return map
}

async function fetchWikipediaExtracts(titles) {
  const unique = [...new Set(titles.filter(Boolean))]
  const map = new Map()
  for (let i = 0; i < unique.length; i += 18) {
    const chunk = unique.slice(i, i + 18)
    const key = `wiki-extract-v1-${chunk.join("|")}`
    const data = await cached(key, async () => {
      await sleep(150)
      const url =
        "https://en.wikipedia.org/w/api.php?" +
        new URLSearchParams({
          action: "query",
          prop: "extracts",
          exintro: "1",
          explaintext: "1",
          redirects: "1",
          titles: chunk.join("|"),
          format: "json",
          origin: "*",
        })
      return fetchJson(url)
    })
    const pages = data.query?.pages || {}
    for (const page of Object.values(pages)) {
      if (!page || page.missing != null || page.invalid != null) continue
      const title = page.title
      const extract = String(page.extract || "")
        .replace(/\s+/g, " ")
        .trim()
      if (title && extract) map.set(title, extract)
    }
  }
  return map
}

function clipBio(text, max = 420) {
  if (!text) return null
  const clean = String(text).replace(/\s+/g, " ").trim()
  if (clean.length <= max) return clean
  const sliced = clean.slice(0, max - 1)
  const cut = Math.max(sliced.lastIndexOf(". "), sliced.lastIndexOf("; "), sliced.lastIndexOf(", "))
  const base = cut > 120 ? sliced.slice(0, cut + 1) : sliced
  return `${base.trim()}…`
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
  return /world cup|champions league|olympic|final|wimbledon|us open|french open|australian open|super bowl|stanley cup|nba|world championship|copa |euro|nations league|grand prix|tour de france|giro|vuelta|masters|world series/.test(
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

function qualifierYear(claim) {
  const point = claim?.qualifiers?.P585?.[0]?.datavalue?.value
  return parseWikiYear(point)
}

/** Best ranking claim with its year when available. */
function extractPeakRankMoment(entity) {
  const claims = entity?.claims?.P1352 || []
  let best = null
  for (const claim of claims) {
    const amount = claim?.mainsnak?.datavalue?.value?.amount
    if (amount == null) continue
    const rank = Number(amount)
    if (!Number.isFinite(rank) || rank <= 0) continue
    const year = qualifierYear(claim)
    if (
      !best ||
      rank < best.rank ||
      (rank === best.rank && (year || 0) > (best.year || 0))
    ) {
      best = { rank, year }
    }
  }
  return best
}

function extractAwardPeakMoment(entity, awardLabels) {
  const claims = entity?.claims?.P166 || []
  const candidates = []
  for (const claim of claims) {
    const id = claim?.mainsnak?.datavalue?.value?.id
    if (!id) continue
    const label = awardLabels[id] || id
    if (!isMajorAward(label)) continue
    const year = qualifierYear(claim)
    if (!year) continue
    candidates.push({
      title: label,
      year,
      weight: isGameLikeTitle(label) ? 3 : 1,
    })
  }
  if (!candidates.length) return null
  candidates.sort((a, b) => b.weight - a.weight || b.year - a.year)
  const best = candidates[0]
  return {
    year: best.year,
    game: formatPeakGameLabel(best.title),
    source: "Wikidata P166 (award received, with point in time)",
  }
}

function resolvePeakMoment({ catalogEntry, entity, awardLabels, sport, birthYear }) {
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

  const awardMoment = extractAwardPeakMoment(entity, awardLabels)
  if (awardMoment) return awardMoment

  const rankMoment = extractPeakRankMoment(entity)
  if (rankMoment?.year) {
    return {
      year: rankMoment.year,
      game: `World No. ${rankMoment.rank} peak ranking season (${sport})`,
      source: "Wikidata P1352 (ranking) with point-in-time qualifier",
    }
  }

  // Soft fallback: sport prime-age year from birth date.
  // Rising stars whose modelled prime is still in the future get the current season
  // labeled as an emerging peak (instead of leaving peak blank).
  if (birthYear) {
    const prime = SPORT_PEAK_AGE[sport] ?? 27
    const currentYear = new Date().getUTCFullYear()
    const modelled = birthYear + prime
    const earliest = birthYear + 16
    if (currentYear >= earliest) {
      const year = Math.min(currentYear, modelled)
      return {
        year,
        game:
          modelled > currentYear
            ? `Emerging peak season (${sport})`
            : `Estimated prime-age season (${sport})`,
        source:
          modelled > currentYear
            ? "Derived from birth year + sport prime-age model (career still rising)"
            : "Derived from birth year + sport prime-age model (no dated major found)",
      }
    }
  }
  return { year: null, game: null, source: null }
}

function claimValues(entity, prop) {
  const claims = entity?.claims?.[prop] || []
  return claims
    .map((c) => c.mainsnak?.datavalue?.value)
    .filter(Boolean)
}

/** Wikidata P2397 YouTube channel ID (string). */
function extractYoutubeChannelId(entity) {
  const raw = claimValues(entity, "P2397")[0]
  if (typeof raw === "string" && raw.trim()) return raw.trim()
  return null
}

function birthYear(entity) {
  const raw = claimValues(entity, "P569")[0]
  if (!raw?.time) return null
  const m = raw.time.match(/([+-]?\d+)-/)
  return m ? Number(m[1]) : null
}

function parseWikiYear(timeValue) {
  const time = typeof timeValue === "string" ? timeValue : timeValue?.time
  if (!time) return null
  const m = String(time).match(/([+-]?\d+)/)
  return m ? Number(m[1]) : null
}

/** Best (lowest) Wikidata ranking statement (P1352). */
function extractPeakWorldRank(entity) {
  const claims = entity?.claims?.P1352 || []
  let best = null
  for (const claim of claims) {
    const amount = claim?.mainsnak?.datavalue?.value?.amount
    if (amount == null) continue
    const rank = Number(amount)
    if (!Number.isFinite(rank) || rank <= 0) continue
    if (best === null || rank < best) best = rank
  }
  return best
}

/**
 * Active if not deceased, no work-period end, and either:
 * - currently ranked in an open feed, or
 * - has an open club membership (P54 without end), or
 * - no strong retirement signal.
 */
function extractActivity(entity, { hasCurrentRanking = false } = {}) {
  if (hasCurrentRanking) {
    return { active: true, statusReason: "current_ranking_feed", careerEndYear: null }
  }

  const death = claimValues(entity, "P570")[0]
  if (death?.time) {
    return {
      active: false,
      statusReason: "deceased",
      careerEndYear: parseWikiYear(death),
    }
  }

  const workEnd = claimValues(entity, "P2032")[0]
  if (workEnd?.time) {
    return {
      active: false,
      statusReason: "work_period_end",
      careerEndYear: parseWikiYear(workEnd),
    }
  }

  const teams = entity?.claims?.P54 || []
  if (teams.length > 0) {
    const openTeams = teams.filter((claim) => !claim.qualifiers?.P582)
    if (openTeams.length > 0) {
      return { active: true, statusReason: "current_club", careerEndYear: null }
    }

    let latestEnd = null
    for (const claim of teams) {
      const end = claim.qualifiers?.P582?.[0]?.datavalue?.value
      const year = parseWikiYear(end)
      if (year != null && (latestEnd === null || year > latestEnd)) latestEnd = year
    }
    const currentYear = new Date().getUTCFullYear()
    if (latestEnd != null && latestEnd < currentYear - 1) {
      return {
        active: false,
        statusReason: "no_current_club",
        careerEndYear: latestEnd,
      }
    }
  }

  return { active: true, statusReason: "assumed_active", careerEndYear: null }
}

async function fetchAwardLabels(awardIds) {
  const unique = [...new Set(awardIds)]
  const labels = {}
  for (let i = 0; i < unique.length; i += 40) {
    const chunk = unique.slice(i, i + 40)
    const data = await cached(`wd-award-labels-${chunk.join("-")}`, async () => {
      await sleep(350)
      const url =
        "https://www.wikidata.org/w/api.php?" +
        new URLSearchParams({
          action: "wbgetentities",
          ids: chunk.join("|"),
          props: "labels",
          languages: "en",
          format: "json",
          origin: "*",
        })
      return fetchJson(url)
    })
    for (const [id, ent] of Object.entries(data.entities || {})) {
      labels[id] = ent.labels?.en?.value || id
    }
  }
  return labels
}

async function fetchPageviews(title) {
  if (!title) return 0
  const end = new Date()
  const start = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
  const fmt = (d) =>
    `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`
  const encoded = encodeURIComponent(title.replace(/ /g, "_"))
  const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/${encoded}/daily/${fmt(start)}/${fmt(end)}`
  try {
    const data = await cached(`pv-${title}`, async () => {
      await sleep(120)
      return fetchJson(url)
    })
    return (data.items || []).reduce((sum, row) => sum + (row.views || 0), 0)
  } catch {
    return 0
  }
}

async function fetchAtpRankings() {
  const url =
    "https://commons.wikimedia.org/w/api.php?" +
    new URLSearchParams({
      action: "query",
      prop: "revisions",
      titles: "Data:ATP_singles_ranking.tab",
      rvslots: "main",
      rvprop: "content",
      format: "json",
      origin: "*",
    })
  const data = await cached("atp-ranking-table", async () => fetchJson(url))
  const page = Object.values(data.query.pages)[0]
  const content = JSON.parse(page.revisions[0].slots.main["*"])
  const byName = new Map()
  for (const row of content.data || []) {
    // schema: wikidata, atp_code, position, name, ...
    const position = row[2]
    const name = row[3]
    const qid = row[0]
    if (!name) continue
    const entry = {
      rank: position,
      qid,
      source: "ATP Tour via Wikimedia Commons",
      listSize: Math.max((content.data || []).length, 200),
    }
    byName.set(String(name).toLowerCase(), entry)
    byName.set(normalizeNameKey(name), entry)
  }
  return byName
}

async function fetchF1Standings() {
  const url = "https://api.jolpi.ca/ergast/f1/current/driverStandings.json"
  const data = await cached("f1-standings", async () => fetchJson(url))
  const list =
    data?.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings || []
  const byName = new Map()
  for (const row of list) {
    const full = `${row.Driver.givenName} ${row.Driver.familyName}`
    const entry = {
      rank: Number(row.position),
      points: Number(row.points),
      wins: Number(row.wins),
      source: "Jolpica F1 API (Ergast-compatible)",
      listSize: list.length,
    }
    byName.set(full.toLowerCase(), entry)
    byName.set(normalizeNameKey(full), entry)
  }
  return byName
}

/** Accent-insensitive person key for matching ESPN / ATP / F1 names. */
function normalizeNameKey(name) {
  return String(name || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\b(jr|sr|iii|ii|iv)\.?\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ")
}

function storeBestStanding(byName, name, row) {
  const key = normalizeNameKey(name)
  if (!key) return
  const prev = byName.get(key)
  if (!prev || row.rank < prev.rank) byName.set(key, row)
}

async function resolveEspnAthlete(ref) {
  if (!ref) return null
  const url = String(ref).replace(/^http:\/\//, "https://")
  const data = await cached(
    `espn-athlete-${url}`,
    async () => {
      await sleep(40)
      return fetchJson(url)
    },
    { ttlMs: 1000 * 60 * 60 * 24 * 14 }
  )
  return data?.displayName || data?.fullName || null
}

async function fetchEspnCategoryLeaders({
  sportPath,
  league,
  season,
  type,
  categoryName,
  limit = 40,
  metricLabel,
}) {
  const url = `https://sports.core.api.espn.com/v2/sports/${sportPath}/leagues/${league}/seasons/${season}/types/${type}/leaders?limit=${limit}`
  const data = await cached(
    `espn-leaders-${sportPath}-${league}-${season}-t${type}-${categoryName}-l${limit}`,
    async () => {
      await sleep(80)
      return fetchJson(url)
    },
    { ttlMs: 1000 * 60 * 60 * 12 }
  )
  const category = (data?.categories || []).find((c) => c.name === categoryName)
  const leaders = category?.leaders || []
  const rows = []
  for (let i = 0; i < leaders.length; i++) {
    const leader = leaders[i]
    const name = await resolveEspnAthlete(leader.athlete?.$ref)
    if (!name) continue
    rows.push({
      name,
      rank: i + 1,
      value: Number(leader.value) || null,
      league,
      season,
      metric: metricLabel,
      source: `ESPN ${league} ${metricLabel} (season ${season})`,
      listSize: Math.max(leaders.length, 30),
    })
  }
  return rows
}

/** Current calendar year on ESPN soccer/NBA season endpoints; fall back one year. */
function espnSeasonCandidates() {
  const year = new Date().getUTCFullYear()
  return [year, year - 1]
}

async function fetchNbaBasketballStandings() {
  const byName = new Map()
  const leagues = [
    { league: "nba", label: "NBA PPG" },
    { league: "wnba", label: "WNBA PPG" },
  ]
  for (const { league, label } of leagues) {
    let rows = []
    for (const season of espnSeasonCandidates()) {
      try {
        rows = await fetchEspnCategoryLeaders({
          sportPath: "basketball",
          league,
          season,
          type: 2,
          categoryName: "pointsPerGame",
          limit: 50,
          metricLabel: label,
        })
      } catch (err) {
        console.warn(`ESPN ${league} ${season}: ${err.message}`)
        rows = []
      }
      if (rows.length >= 10) break
    }
    for (const row of rows) storeBestStanding(byName, row.name, row)
    console.log(`ESPN ${league}: ${rows.length} PPG leaders`)
  }
  return byName
}

async function fetchFootballScorerStandings() {
  const byName = new Map()
  const leagues = [
    { league: "eng.1", label: "Premier League goals" },
    { league: "esp.1", label: "La Liga goals" },
    { league: "ger.1", label: "Bundesliga goals" },
    { league: "ita.1", label: "Serie A goals" },
    { league: "fra.1", label: "Ligue 1 goals" },
    { league: "usa.1", label: "MLS goals" },
    { league: "uefa.champions", label: "UCL goals" },
  ]
  for (const { league, label } of leagues) {
    let rows = []
    for (const season of espnSeasonCandidates()) {
      try {
        rows = await fetchEspnCategoryLeaders({
          sportPath: "soccer",
          league,
          season,
          type: 1,
          categoryName: "goalsLeaders",
          limit: 40,
          metricLabel: label,
        })
      } catch (err) {
        console.warn(`ESPN ${league} ${season}: ${err.message}`)
        rows = []
      }
      if (rows.length >= 8) break
    }
    for (const row of rows) storeBestStanding(byName, row.name, row)
    console.log(`ESPN ${league}: ${rows.length} scorers`)
  }
  return byName
}

function lookupStandingByName(byName, athleteName) {
  if (!byName?.size) return null
  const key = normalizeNameKey(athleteName)
  if (byName.has(key)) return byName.get(key)
  // Soft match: full containment either way (handles middle names / accents already stripped).
  for (const [mapKey, row] of byName.entries()) {
    if (key.includes(mapKey) || mapKey.includes(key)) return row
  }
  // Last-name + first-token match when unique among leaders.
  const parts = key.split(" ").filter(Boolean)
  if (parts.length < 2) return null
  const last = parts[parts.length - 1]
  const first = parts[0]
  const candidates = []
  for (const [mapKey, row] of byName.entries()) {
    const mapParts = mapKey.split(" ").filter(Boolean)
    if (mapParts.length < 2) continue
    if (
      mapParts[mapParts.length - 1] === last &&
      mapParts[0] === first
    ) {
      candidates.push(row)
    }
  }
  return candidates.length === 1 ? candidates[0] : null
}

function overallFromSkills(skills) {
  const values = Object.values(skills)
  return Math.min(100, Math.max(1, Math.round(values.reduce((a, b) => a + b, 0) / values.length)))
}

/** Typical prime age by sport — used to estimate current level vs career peak. */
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
}

/**
 * Form factor relative to career prime.
 * ~1.0 near prime, declines after (and is slightly lower while still rising).
 */
function primeFormFactor(age, sport) {
  if (age == null || !Number.isFinite(age)) return 0.75
  const peakAge = SPORT_PEAK_AGE[sport] ?? 27
  if (age <= peakAge) {
    // Rise from ~0.55 at 18 toward 1.0 at peak.
    const t = Math.max(0, Math.min(1, (age - 18) / Math.max(1, peakAge - 18)))
    return 0.55 + 0.45 * t
  }
  const yearsPast = age - peakAge
  // ~5.5% drop per year after prime, floor at 0.28 so veterans aren't zeroed.
  return Math.max(0.28, 1 - yearsPast * 0.055)
}

async function main() {
  if (!fs.existsSync(rosterPath)) {
    throw new Error(`Missing ${rosterPath}`)
  }
  const roster = JSON.parse(fs.readFileSync(rosterPath, "utf8"))
  console.log(`Roster: ${roster.length} athletes`)

  if (!fs.existsSync(titleCatalogPath)) {
    throw new Error(
      `Missing ${titleCatalogPath}. Run: python3 scripts/build-title-catalog.py`
    )
  }
  const titleCatalog = JSON.parse(fs.readFileSync(titleCatalogPath, "utf8"))
  console.log(
    `Title catalog: ${Object.keys(titleCatalog.athletes || {}).length} athletes`
  )

  const atp = await fetchAtpRankings()
  const f1 = await fetchF1Standings()
  const nba = await fetchNbaBasketballStandings()
  const football = await fetchFootballScorerStandings()
  console.log(
    `ATP rows: ${atp.size}, F1 drivers: ${f1.size}, NBA/WNBA: ${nba.size}, Football scorers: ${football.size}`
  )

  for (const athlete of roster) {
    if (!athlete.wikidataId) {
      athlete.wikidataId = await resolveWikidataId(athlete.name, athlete.sport)
      console.log(`Resolved ${athlete.name} -> ${athlete.wikidataId}`)
    }
  }

  const ids = roster.map((a) => a.wikidataId).filter(Boolean)
  const entities = await fetchEntities(ids)

  const allAwardIds = []
  for (const id of ids) {
    for (const val of claimValues(entities[id], "P166")) {
      if (val?.id) allAwardIds.push(val.id)
    }
  }
  const awardLabels = await fetchAwardLabels(allAwardIds)

  const wikiTitles = []
  for (const id of ids) {
    const title = wikiTitleFromSitelinks(entities[id]?.sitelinks)
    if (title) wikiTitles.push(title)
  }
  console.log(`Fetching Wikipedia bios for ${[...new Set(wikiTitles)].length} titles…`)
  const wikiExtracts = await fetchWikipediaExtracts(wikiTitles)
  console.log(`Wikipedia extracts: ${wikiExtracts.size}`)

  const enriched = []
  for (const athlete of roster) {
    const entity = athlete.wikidataId ? entities[athlete.wikidataId] : null
    const awardIds = claimValues(entity, "P166")
      .map((v) => v.id)
      .filter(Boolean)
    const awards = awardIds.map((id) => awardLabels[id] || id)
    const wikidataMajorAwards = awards.filter(isMajorAward)
    const catalogEntry = titleCatalog.athletes?.[athlete.id]
    const catalogMajors = catalogEntry?.majors || []
    const catalogMajorCount = catalogEntry?.majorCount || 0
    const catalogMajorPoints = catalogEntry?.majorPoints || 0
    // Prefer the richer signal: curated catalog when present, else Wikidata majors.
    const majorAwardCount = Math.max(
      wikidataMajorAwards.length,
      catalogMajorCount
    )
    const majorPoints = Math.max(
      wikidataMajorAwards.length * 5,
      catalogMajorPoints
    )
    const majorAwards = [
      ...catalogMajors.map(
        (m) =>
          `${m.title}${m.count ? ` ×${m.count}` : m.year ? ` (${m.year})` : ""} [${m.source}]`
      ),
      ...wikidataMajorAwards,
    ].slice(0, 12)
    const sitelinks = entity?.sitelinks ? Object.keys(entity.sitelinks).length : 0
    const title = wikiTitleFromSitelinks(entity?.sitelinks)
    const pageviews90d = await fetchPageviews(title)
    const description = entity?.descriptions?.en?.value || null
    const wikiBio = title ? wikiExtracts.get(title) : null
    const bio = clipBio(wikiBio) || clipBio(description, 280)
    const year = birthYear(entity)
    const peakMoment = resolvePeakMoment({
      catalogEntry,
      entity,
      awardLabels,
      sport: athlete.sport,
      birthYear: year,
    })
    const age = year ? new Date().getUTCFullYear() - year : null
    // Longevity proxy: years since age 18, capped.
    const careerYears = age ? Math.max(0, Math.min(age - 18, 30)) : 0

    let worldRank = null
    let worldRankPoints = null
    let worldRankSource = null
    let rankListSize = null

    const nameKey = athlete.name.toLowerCase()
    const nameKeyPlain = normalizeNameKey(athlete.name)
    if (athlete.sport === "Tennis") {
      const hit =
        atp.get(nameKey) ||
        atp.get(nameKeyPlain) ||
        lookupStandingByName(atp, athlete.name)
      if (hit) {
        worldRank = hit.rank
        worldRankSource = hit.source
        rankListSize = hit.listSize || Math.max(200, Math.ceil(atp.size / 2))
      }
    } else if (athlete.sport === "Formula 1") {
      let hit = f1.get(nameKey) || f1.get(nameKeyPlain) || lookupStandingByName(f1, athlete.name)
      if (!hit) {
        for (const [driverName, row] of f1.entries()) {
          if (
            nameKeyPlain.includes(normalizeNameKey(driverName)) ||
            normalizeNameKey(driverName).includes(nameKeyPlain)
          ) {
            hit = row
            break
          }
        }
      }
      if (hit) {
        worldRank = hit.rank
        worldRankPoints = hit.points
        worldRankSource = hit.source
        rankListSize = hit.listSize
      }
    } else if (athlete.sport === "Basketball") {
      const hit = lookupStandingByName(nba, athlete.name)
      if (hit) {
        worldRank = hit.rank
        worldRankPoints = hit.value
        worldRankSource = hit.source
        rankListSize = hit.listSize
      }
    } else if (athlete.sport === "Football") {
      const hit = lookupStandingByName(football, athlete.name)
      if (hit) {
        worldRank = hit.rank
        worldRankPoints = hit.value
        worldRankSource = hit.source
        rankListSize = hit.listSize
      }
    } else if (athlete.wikidataId && worldRank == null) {
      // ATP rows also include wikidata ids
      for (const hit of atp.values()) {
        if (hit.qid === athlete.wikidataId) {
          worldRank = hit.rank
          worldRankSource = hit.source
          rankListSize = hit.listSize || Math.max(200, Math.ceil(atp.size / 2))
          break
        }
      }
    }

    const peakWorldRank = extractPeakWorldRank(entity)
    let activity = extractActivity(entity, {
      hasCurrentRanking: worldRank != null,
    })
    // Wikidata club memberships are often incomplete. If our curated roster
    // still lists a club and the athlete is of typical active age, keep them active.
    if (
      !activity.active &&
      activity.statusReason === "no_current_club" &&
      athlete.club &&
      age != null &&
      age <= 42
    ) {
      activity = {
        active: true,
        statusReason: "roster_club",
        careerEndYear: null,
      }
    }

    const youtubeChannelId = extractYoutubeChannelId(entity)

    enriched.push({
      ...athlete,
      wikipediaTitle: title,
      bio,
      peakYear: peakMoment.year,
      peakGame: peakMoment.game,
      peakMomentSource: peakMoment.source,
      youtubeChannelId,
      metrics: {
        awardCount: awards.length,
        majorAwardCount,
        majorPoints,
        wikidataMajorCount: wikidataMajorAwards.length,
        catalogMajorCount,
        sitelinks,
        pageviews90d,
        birthYear: year,
        age,
        careerYears,
        worldRank,
        worldRankPoints,
        worldRankSource,
        rankListSize,
        peakWorldRank,
        peakWorldRankSource: peakWorldRank
          ? "Wikidata P1352 (best ranking statement)"
          : null,
        active: activity.active,
        statusReason: activity.statusReason,
        careerEndYear: activity.careerEndYear,
        sampleAwards: awards.slice(0, 8),
        sampleMajors: majorAwards.slice(0, 8),
      },
    })
    console.log(
      `Metrics ${athlete.name}: awards=${awards.length} majors=${majorAwardCount} peak=${peakMoment.year ?? "-"}/${peakMoment.game ? "game" : "-"} sitelinks=${sitelinks} pv=${pageviews90d} active=${activity.active}`
    )
  }

  const awardScores = logMinMax(enriched.map((a) => a.metrics.awardCount))
  const majorScores = logMinMax(enriched.map((a) => a.metrics.majorPoints))
  const notabilityScores = logMinMax(enriched.map((a) => a.metrics.sitelinks))
  const attentionScores = logMinMax(enriched.map((a) => a.metrics.pageviews90d))
  const longevityScores = linearMinMax(enriched.map((a) => a.metrics.careerYears))

  const athletes = enriched.map((athlete, index) => {
    const currentStandingFromRank = rankToScore(
      athlete.metrics.worldRank,
      athlete.metrics.rankListSize
    )
    const peakStandingFromRank = rankToScore(
      athlete.metrics.peakWorldRank,
      Math.max(athlete.metrics.rankListSize || 0, 500)
    )
    // Standing without an official peak rank: blend notability + majors + awards
    // so incomplete Wikidata award pages cannot crush current stars alone.
    const blendedStanding = Math.round(
      notabilityScores[index] * 0.4 +
        majorScores[index] * 0.4 +
        awardScores[index] * 0.2
    )
    const accoladesProxy = Math.round(
      awardScores[index] * 0.45 + majorScores[index] * 0.55
    )

    // Peak = career-high quality. Do NOT use current pageviews here —
    // fame today would otherwise make veterans look like they're still at peak.
    const peakStanding = peakStandingFromRank ?? blendedStanding
    const formFactor = primeFormFactor(athlete.metrics.age, athlete.sport)
    const peakAge = SPORT_PEAK_AGE[athlete.sport] ?? 27

    const skills = {
      standing: peakStanding,
      accolades: awardScores[index],
      majors: majorScores[index],
      notability: notabilityScores[index],
      // Store age-curve "prime signal" in the attention slot for peak breakdown
      // (historical peak form = 100 at prime age model).
      attention: Math.min(100, Math.max(1, Math.round(100 * Math.min(1, formFactor + (1 - formFactor) * 0.15)))),
      longevity: longevityScores[index],
    }
    // For peak index, treat prime-era form as fully realized (100), not today's curve.
    const peakSkills = {
      standing: peakStanding,
      accolades: awardScores[index],
      majors: majorScores[index],
      notability: notabilityScores[index],
      prime: 100,
      longevity: longevityScores[index],
    }
    const peakScore = overallFromSkills(peakSkills)

    // Current level: live ranking if available, otherwise peak scaled by age curve,
    // with a small recent-attention nudge (capped so fame ≠ form).
    const attentionNudge = Math.round(attentionScores[index] * 0.12)
    let currentStanding
    let standingMeta
    if (currentStandingFromRank != null) {
      currentStanding = currentStandingFromRank
      standingMeta = {
        metric: "current_world_rank",
        value: athlete.metrics.worldRank,
        source: athlete.metrics.worldRankSource,
      }
    } else {
      currentStanding = Math.min(
        100,
        Math.max(1, Math.round(peakStanding * formFactor + attentionNudge * 0.25))
      )
      standingMeta = {
        metric: "age_curve_from_peak",
        value: Number(formFactor.toFixed(3)),
        source: `No live ranking feed; current standing = peak standing × sport age curve (prime ≈ ${peakAge}).`,
      }
    }

    const currentForm = Math.min(
      100,
      Math.max(1, Math.round(100 * formFactor + attentionNudge * 0.35))
    )
    const currentPedigree = Math.min(
      100,
      Math.max(1, Math.round(accoladesProxy * (0.55 + 0.45 * formFactor)))
    )

    const currentSkills = athlete.metrics.active
      ? {
          standing: currentStanding,
          form: currentForm,
          pedigree: currentPedigree,
        }
      : null
    let currentScore = currentSkills ? overallFromSkills(currentSkills) : null
    // Past prime: current must stay below peak (fame/pageviews cannot erase aging).
    if (
      currentScore != null &&
      athlete.metrics.age != null &&
      athlete.metrics.age > peakAge + 1
    ) {
      const ceiling = Math.max(
        1,
        Math.round(peakScore * Math.min(0.97, formFactor + 0.08))
      )
      currentScore = Math.min(currentScore, ceiling, peakScore - 1)
    } else if (currentScore != null) {
      currentScore = Math.min(currentScore, peakScore)
    }

    // Keep UI skill bars on peak dimensions; expose today's curve in meta.
    skills.attention = attentionScores[index]

    const skillMeta = {
      standing: peakStandingFromRank
        ? {
            metric: "peak_world_rank",
            value: athlete.metrics.peakWorldRank,
            source: athlete.metrics.peakWorldRankSource,
          }
        : {
            metric: "blended_standing_proxy",
            value: blendedStanding,
            source:
              "No Wikidata peak ranking (P1352); standing blends notability + curated/Wikidata majors + awards (40/40/20).",
          },
      accolades: {
        metric: "wikidata_award_count",
        value: athlete.metrics.awardCount,
        source: "Wikidata P166 (award received), CC0",
      },
      majors: {
        metric: "major_title_points",
        value: athlete.metrics.majorPoints,
        source:
          athlete.metrics.catalogMajorCount > 0
            ? `Curated title catalog (${athlete.metrics.catalogMajorCount} titles, weighted) supplemented by Wikidata majors (${athlete.metrics.wikidataMajorCount})`
            : "Wikidata P166 labels matched to major-title patterns",
      },
      notability: {
        metric: "wikidata_sitelinks",
        value: athlete.metrics.sitelinks,
        source: "Wikidata sitelinks count, CC0",
      },
      attention: {
        metric: "wikipedia_pageviews_90d",
        value: athlete.metrics.pageviews90d,
        source:
          "Wikimedia Pageviews API — used only as a small nudge for current form, not for peak.",
      },
      longevity: {
        metric: "career_years_proxy",
        value: athlete.metrics.careerYears,
        source: "Derived from Wikidata birth year (P569): years since age 18, capped at 30",
      },
    }

    return {
      id: athlete.id,
      name: athlete.name,
      sport: athlete.sport,
      country: athlete.country,
      club: athlete.club,
      wikidataId: athlete.wikidataId,
      wikipediaTitle: athlete.wikipediaTitle,
      bio: athlete.bio,
      peakYear: athlete.peakYear,
      peakGame: athlete.peakGame,
      peakMomentSource: athlete.peakMomentSource,
      youtubeChannelId: athlete.youtubeChannelId || null,
      metrics: {
        ...athlete.metrics,
        primeAge: peakAge,
        formFactor: Number(formFactor.toFixed(3)),
      },
      skills,
      skillMeta,
      score: peakScore,
      peakScore,
      currentScore,
      currentSkills,
      currentStandingMeta: athlete.metrics.active ? standingMeta : null,
      active: athlete.metrics.active,
      statusReason: athlete.metrics.statusReason,
    }
  })

  athletes.sort((a, b) => b.peakScore - a.peakScore || a.name.localeCompare(b.name))

  const payload = {
    generatedAt: new Date().toISOString(),
    formula: {
      overall:
        "Peak is a career-high index. Current is an age-adjusted form estimate for active athletes and is forced below peak after prime age — pageview fame alone cannot keep veterans at all-time level.",
      peak:
        "Peak averages peak standing, accolades, majors, notability, a full prime-era signal (100), and longevity. Majors use a curated title catalog (FIFA/UEFA/NBA/ATP/etc.) plus Wikidata. Peak standing uses P1352 when present; otherwise notability+majors+awards. Sorted by peakScore. Each athlete also carries a bio plus peak year / signature game when sources allow.",
      current:
        "Active only. Uses live ATP/F1 rank, ESPN NBA/WNBA PPG leaders, or ESPN football league/UCL goal ranks when available; otherwise peak standing × sport-specific age curve (e.g. football prime ≈ 28, ~5.5% drop per year after). Small Wikipedia attention nudge only. After prime+1 year, current is capped below peak.",
      normalization:
        "Accolades, major points, notability, and pageviews use log1p min-max across the roster. Longevity uses linear min-max. Standing uses log rank conversion.",
      dimensions: {
        standing:
          "Peak: best Wikidata P1352, else blend of notability + major titles + awards. Current: live rank or age-curved peak standing.",
        accolades: "Count of Wikidata award_received (P166).",
        majors:
          "Weighted major titles from curated catalog (with sources) and/or Wikidata major-pattern awards.",
        notability: "Number of Wikidata sitelinks.",
        attention: "Pageviews shown for context; only a small nudge to current form, not peak.",
        longevity: "Years since age 18 from Wikidata birth date, capped at 30.",
      },
    },
    sources: [
      {
        name: "Curated major-title catalog",
        license: "Project data (each title cites FIFA/UEFA/NBA/ATP/IOC/etc.)",
        url: "/title-catalog.json",
        usedFor: [
          "World Cups, Champions Leagues, Ballons d'Or, NBA titles, Grand Slams, F1 championships, Olympic golds",
          "signature peak games / years for curated stars",
        ],
      },
      {
        name: "Wikidata",
        license: "CC0-1.0",
        url: "https://www.wikidata.org/",
        usedFor: [
          "awards",
          "birth/death dates",
          "work period",
          "club memberships",
          "peak rankings (P1352)",
          "sitelinks",
          "descriptions",
          "entity ids",
        ],
      },
      {
        name: "English Wikipedia",
        license: "CC BY-SA 4.0",
        url: "https://en.wikipedia.org/",
        usedFor: ["short athlete bios (intro extracts)"],
      },
      {
        name: "Wikimedia Pageviews API",
        license: "Terms of Use",
        url: "https://wikimedia.org/api/rest_v1/",
        usedFor: ["90-day English Wikipedia attention / current form proxy"],
      },
      {
        name: "ATP singles ranking table",
        license: "CC0-1.0 (Commons tabular data; upstream ATP Tour)",
        url: "https://commons.wikimedia.org/wiki/Data:ATP_singles_ranking.tab",
        usedFor: ["tennis current world standing"],
      },
      {
        name: "Jolpica F1 API",
        license: "Ergast-compatible open API",
        url: "https://api.jolpi.ca/ergast/f1/current/driverStandings.json",
        usedFor: ["Formula 1 current world standing"],
      },
      {
        name: "ESPN Sports Core API",
        license: "ESPN public sports data (fair use / attribution)",
        url: "https://sports.core.api.espn.com/",
        usedFor: [
          "NBA & WNBA points-per-game leaders (current basketball standing)",
          "Premier League, La Liga, Bundesliga, Serie A, Ligue 1, MLS, and UCL goal leaders (current football standing)",
        ],
      },
    ],
    athletes,
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true })
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2))
  // Persist resolved QIDs back into roster for stable re-runs
  fs.writeFileSync(
    rosterPath,
    JSON.stringify(
      roster.map(({ id, name, sport, country, club, wikidataId }) => ({
        id,
        name,
        sport,
        country,
        club,
        wikidataId,
      })),
      null,
      2
    )
  )
  console.log(`Wrote ${athletes.length} athletes -> ${outPath}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
