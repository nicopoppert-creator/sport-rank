#!/usr/bin/env node
/**
 * Import former national-team footballers from Wikidata.
 *
 * Usage:
 *   node scripts/import-former-internationals.mjs germany
 *   node scripts/import-former-internationals.mjs france
 *
 * "Former" = capped for the configured national teams, and currently has no
 * open national-team membership (P54 without end date) on those sides.
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const rosterPath = path.join(root, "data", "roster.json")
const denylistPath = path.join(root, "data", "roster-denylist.json")
const UA = "FieldIndex/1.0 (former internationals; https://cursor.com)"

const NATIONS = {
  germany: {
    label: "Germany / East Germany",
    defaultCountry: "Germany",
    source: "wikidata-german-former-internationals",
    // DE men/women + DDR men/women
    teams: ["Q43310", "Q154408", "Q152424", "Q186524"],
  },
  france: {
    label: "France",
    defaultCountry: "France",
    source: "wikidata-french-former-internationals",
    // France men/women
    teams: ["Q47774", "Q751363"],
  },
  italy: {
    label: "Italy",
    defaultCountry: "Italy",
    source: "wikidata-italian-former-internationals",
    // Italy men/women
    teams: ["Q676899", "Q774242"],
  },
  england: {
    label: "England",
    defaultCountry: "England",
    source: "wikidata-english-former-internationals",
    // England men/women
    teams: ["Q47762", "Q204353"],
  },
  spain: {
    label: "Spain",
    defaultCountry: "Spain",
    source: "wikidata-spanish-former-internationals",
    // Spain men/women
    teams: ["Q42267", "Q168757"],
  },
  brazil: {
    label: "Brazil",
    defaultCountry: "Brazil",
    source: "wikidata-brazilian-former-internationals",
    // Brazil men/women
    teams: ["Q83459", "Q485984"],
  },
  argentina: {
    label: "Argentina",
    defaultCountry: "Argentina",
    source: "wikidata-argentine-former-internationals",
    // Argentina men/women
    teams: ["Q79800", "Q302973"],
  },
  senegal: {
    label: "Senegal",
    defaultCountry: "Senegal",
    source: "wikidata-senegalese-former-internationals",
    // Senegal men/women
    teams: ["Q207441", "Q776363"],
  },
  morocco: {
    label: "Morocco",
    defaultCountry: "Morocco",
    source: "wikidata-moroccan-former-internationals",
    // Morocco men/women
    teams: ["Q207337", "Q1810721"],
  },
  "ivory-coast": {
    label: "Ivory Coast",
    defaultCountry: "Ivory Coast",
    source: "wikidata-ivorian-former-internationals",
    // Ivory Coast men/women
    teams: ["Q175145", "Q1544423"],
  },
}

const key = (process.argv[2] || "").toLowerCase()
if (!NATIONS[key]) {
  console.error(
    `Usage: node scripts/import-former-internationals.mjs <${Object.keys(NATIONS).join("|")}>`
  )
  process.exit(1)
}

const nation = NATIONS[key]
const teamList = nation.teams.map((q) => `wd:${q}`).join(" ")

const QUERY = `
SELECT DISTINCT ?item ?itemLabel ?countryLabel ?caps WHERE {
  VALUES ?team { ${teamList} }
  ?item p:P54 ?stmt .
  ?stmt ps:P54 ?team .
  OPTIONAL { ?stmt pq:P1350 ?caps }
  FILTER NOT EXISTS {
    VALUES ?openTeam { ${teamList} }
    ?item p:P54 ?openStmt .
    ?openStmt ps:P54 ?openTeam .
    FILTER NOT EXISTS { ?openStmt pq:P582 ?openEnd }
  }
  OPTIONAL { ?item wdt:P27 ?country . }
  # Keep capped internationals even if they later held office / activism roles.
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en,fr,de". }
}
ORDER BY DESC(?caps) ASC(?itemLabel)
`

function slugify(name) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
}

function qidFromUri(uri) {
  const m = String(uri).match(/\/(Q\d+)$/)
  return m ? m[1] : null
}

async function sparql(query) {
  const url =
    "https://query.wikidata.org/sparql?" +
    new URLSearchParams({ query, format: "json" })
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/sparql-results+json" },
    })
    if (res.ok) return res.json()
    const body = await res.text()
    console.warn(`SPARQL ${res.status} (attempt ${attempt + 1}): ${body.slice(0, 200)}`)
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)))
  }
  throw new Error("SPARQL failed after retries")
}

function loadDenylist() {
  if (!fs.existsSync(denylistPath)) return { ids: new Set(), qids: new Set() }
  const raw = JSON.parse(fs.readFileSync(denylistPath, "utf8"))
  const ids = new Set((Array.isArray(raw) ? raw : raw.ids || []).map(String))
  const qids = new Set((raw.wikidataIds || []).map(String))
  return { ids, qids }
}

async function main() {
  const denylist = loadDenylist()
  const roster = JSON.parse(fs.readFileSync(rosterPath, "utf8"))
  const byQid = new Set(roster.map((a) => a.wikidataId).filter(Boolean))
  const byId = new Set(roster.map((a) => a.id))
  const byName = new Map(roster.map((a) => [a.name.toLowerCase(), a]))

  console.log(`Querying Wikidata for former ${nation.label} internationals…`)
  const data = await sparql(QUERY)
  const rows = data.results?.bindings || []
  console.log(`SPARQL rows: ${rows.length}`)

  let added = 0
  let skippedExisting = 0
  const additions = []

  for (const row of rows) {
    const qid = qidFromUri(row.item?.value)
    const name = row.itemLabel?.value
    if (!qid || !name || /^Q\d+$/.test(name)) continue
    if (denylist.qids.has(qid)) continue

    if (byQid.has(qid)) {
      skippedExisting += 1
      continue
    }

    const existingByName = byName.get(name.toLowerCase())
    if (existingByName) {
      if (!existingByName.wikidataId) existingByName.wikidataId = qid
      if (existingByName.sport === "Football") {
        existingByName.country =
          existingByName.country || nation.defaultCountry
      }
      byQid.add(qid)
      skippedExisting += 1
      continue
    }

    let id = slugify(name)
    if (!id || denylist.ids.has(id)) continue
    if (byId.has(id)) id = `${id}-${qid.toLowerCase()}`
    if (byId.has(id) || denylist.ids.has(id)) continue

    const country =
      row.countryLabel?.value && !/^Q\d+$/.test(row.countryLabel.value)
        ? row.countryLabel.value
        : nation.defaultCountry

    const entry = {
      id,
      name,
      sport: "Football",
      country,
      club: null,
      wikidataId: qid,
      source: nation.source,
    }
    roster.push(entry)
    additions.push(entry)
    byQid.add(qid)
    byId.add(id)
    byName.set(name.toLowerCase(), entry)
    added += 1
  }

  fs.writeFileSync(rosterPath, JSON.stringify(roster, null, 2) + "\n")
  console.log(
    `Done. added=${added} skippedExisting=${skippedExisting} roster=${roster.length}`
  )
  console.log(
    `Sample new: ${additions
      .slice(0, 8)
      .map((a) => a.name)
      .join(", ")}`
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
