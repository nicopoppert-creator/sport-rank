#!/usr/bin/env node
/**
 * Import every active squad player from an ESPN soccer league into data/roster.json.
 *
 * Usage:
 *   node scripts/import-espn-league.mjs ger.1 bundesliga
 *   node scripts/import-espn-league.mjs eng.1 premier-league
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { spawnSync } from "node:child_process"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const rosterPath = path.join(root, "data", "roster.json")
const denylistPath = path.join(root, "data", "roster-denylist.json")
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"

const LEAGUE = process.argv[2] || "eng.1"
const LABEL = process.argv[3] || LEAGUE
const cacheDir = path.join(root, "data", "cache", LABEL.replace(/[^a-z0-9-]+/gi, "-"))

/** ESPN often 403s bare fetch(); prefer cache, else curl. */
function curlJson(url, cacheFile) {
  if (cacheFile && fs.existsSync(cacheFile)) {
    return JSON.parse(fs.readFileSync(cacheFile, "utf8"))
  }
  fs.mkdirSync(cacheDir, { recursive: true })
  const tmp = cacheFile || path.join(cacheDir, `tmp-${Date.now()}.json`)
  for (let attempt = 0; attempt < 5; attempt++) {
    const result = spawnSync(
      "curl",
      [
        "-sL",
        "-A",
        UA,
        "-H",
        "Accept: application/json",
        "-H",
        "Referer: https://www.espn.com/",
        "-o",
        tmp,
        "-w",
        "%{http_code}",
        url,
      ],
      { encoding: "utf8" }
    )
    const code = (result.stdout || "").trim()
    if (code === "200") {
      return JSON.parse(fs.readFileSync(tmp, "utf8"))
    }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1200 * (attempt + 1))
  }
  throw new Error(`curl failed for ${url}`)
}

function slugify(name) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48)
}

function uniqueId(base, used) {
  let id = base || "player"
  if (!used.has(id)) {
    used.add(id)
    return id
  }
  let n = 2
  while (used.has(`${id}-${n}`)) n += 1
  const next = `${id}-${n}`
  used.add(next)
  return next
}

function countryFromAthlete(athlete) {
  const c =
    athlete.citizenship ||
    athlete.citizenshipCountry?.abbreviation ||
    athlete.flag?.alt ||
    null
  if (!c) return "Unknown"
  const map = {
    GER: "Germany",
    Germany: "Germany",
    FRA: "France",
    ESP: "Spain",
    ENG: "England",
    England: "England",
    SCO: "Scotland",
    WAL: "Wales",
    IRL: "Ireland",
    NIR: "Northern Ireland",
    BRA: "Brazil",
    POR: "Portugal",
    NED: "Netherlands",
    BEL: "Belgium",
    AUT: "Austria",
    SUI: "Switzerland",
    CRO: "Croatia",
    DEN: "Denmark",
    POL: "Poland",
    ITA: "Italy",
    ARG: "Argentina",
    USA: "USA",
    JPN: "Japan",
    KOR: "South Korea",
    NOR: "Norway",
    SWE: "Sweden",
    TUR: "Turkey",
    CZE: "Czech Republic",
    HUN: "Hungary",
    GRE: "Greece",
    SEN: "Senegal",
    CIV: "Ivory Coast",
    GHA: "Ghana",
    NGA: "Nigeria",
    CMR: "Cameroon",
    MAR: "Morocco",
    ALG: "Algeria",
    TUN: "Tunisia",
    EGY: "Egypt",
    MLI: "Mali",
    GNB: "Guinea-Bissau",
    GUI: "Guinea",
    COD: "DR Congo",
    ANG: "Angola",
    JAM: "Jamaica",
    SUR: "Suriname",
    ALB: "Albania",
    KVX: "Kosovo",
    BIH: "Bosnia and Herzegovina",
    SRB: "Serbia",
    MNE: "Montenegro",
    MKD: "North Macedonia",
    SVN: "Slovenia",
    SVK: "Slovakia",
    ROU: "Romania",
    UKR: "Ukraine",
    GEO: "Georgia",
    ARM: "Armenia",
    ISR: "Israel",
    AUS: "Australia",
    CAN: "Canada",
    MEX: "Mexico",
    COL: "Colombia",
    URU: "Uruguay",
    CHI: "Chile",
    ECU: "Ecuador",
    PAR: "Paraguay",
    PER: "Peru",
    VEN: "Venezuela",
    NZL: "New Zealand",
    IRN: "Iran",
    IRQ: "Iraq",
    KSA: "Saudi Arabia",
    UAE: "United Arab Emirates",
    QAT: "Qatar",
    CHN: "China",
    IDN: "Indonesia",
    PHI: "Philippines",
    THA: "Thailand",
    VIE: "Vietnam",
  }
  return map[c] || c
}

function fetchTeams() {
  const data = curlJson(
    `https://site.api.espn.com/apis/site/v2/sports/soccer/${LEAGUE}/teams?limit=50`,
    path.join(cacheDir, "teams.json")
  )
  const teams =
    data?.sports?.[0]?.leagues?.[0]?.teams?.map((row) => row.team) || []
  return teams.map((t) => ({
    id: String(t.id),
    name: t.displayName || t.name,
  }))
}

function fetchRoster(teamId) {
  const data = curlJson(
    `https://site.api.espn.com/apis/site/v2/sports/soccer/${LEAGUE}/teams/${teamId}/roster`,
    path.join(cacheDir, `roster-${teamId}.json`)
  )
  return data?.athletes || []
}

function loadDenylist() {
  if (!fs.existsSync(denylistPath)) return new Set()
  const raw = JSON.parse(fs.readFileSync(denylistPath, "utf8"))
  const ids = Array.isArray(raw) ? raw : raw.ids || raw.wikidataIds || []
  return new Set(ids.map(String))
}

function main() {
  const roster = JSON.parse(fs.readFileSync(rosterPath, "utf8"))
  const denylist = loadDenylist()
  const usedIds = new Set(roster.map((a) => a.id))
  const byName = new Map(roster.map((a) => [a.name.toLowerCase(), a]))
  const sourceTag = `espn-${LABEL}-roster`

  const teams = fetchTeams()
  console.log(`${LABEL} (${LEAGUE}) teams: ${teams.length}`)
  if (teams.length < 16) {
    throw new Error(`Expected ~18–20 ${LABEL} teams, got ${teams.length}`)
  }

  let added = 0
  let skipped = 0
  let inactive = 0
  const additions = []

  for (const team of teams) {
    let athletes = []
    try {
      athletes = fetchRoster(team.id)
    } catch (err) {
      console.warn(`Roster failed for ${team.name}: ${err.message}`)
      continue
    }
    let teamAdded = 0
    for (const athlete of athletes) {
      const name = athlete.displayName || athlete.fullName
      if (!name) continue
      const status = (athlete.status?.type || athlete.status?.name || "")
        .toString()
        .toLowerCase()
      if (status && status !== "active") {
        inactive += 1
        continue
      }
      const existing = byName.get(name.toLowerCase())
      if (existing) {
        if (!existing.club || existing.sport === "Football") {
          existing.club = team.name
          existing.sport = "Football"
        }
        skipped += 1
        continue
      }
      const id = uniqueId(athlete.slug || slugify(name), usedIds)
      if (denylist.has(id)) {
        skipped += 1
        continue
      }
      const entry = {
        id,
        name,
        sport: "Football",
        country: countryFromAthlete(athlete),
        club: team.name,
        wikidataId: null,
        espnId: athlete.id ? String(athlete.id) : null,
        source: sourceTag,
      }
      roster.push(entry)
      byName.set(name.toLowerCase(), entry)
      additions.push(entry)
      added += 1
      teamAdded += 1
    }
    console.log(`${team.name}: roster ${athletes.length}, added ${teamAdded}`)
  }

  fs.writeFileSync(rosterPath, JSON.stringify(roster, null, 2) + "\n")
  console.log(
    `Done. added=${added} skippedExisting=${skipped} skippedInactive=${inactive} roster=${roster.length}`
  )
  console.log(`Sample new: ${additions.slice(0, 5).map((a) => a.name).join(", ")}`)
}

try {
  main()
} catch (err) {
  console.error(err)
  process.exit(1)
}
