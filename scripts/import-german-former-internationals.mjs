#!/usr/bin/env node
/**
 * Import former Germany / East Germany national-team footballers from Wikidata.
 *
 * "Former" = capped for DE (men/women) or DDR (men/women), and currently has
 * no open national-team membership (P54 without end date) on those sides.
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const rosterPath = path.join(root, "data", "roster.json")
const denylistPath = path.join(root, "data", "roster-denylist.json")
const UA = "FieldIndex/1.0 (german former internationals; https://cursor.com)"
const SOURCE = "wikidata-german-former-internationals"

const QUERY = `
SELECT DISTINCT ?item ?itemLabel ?countryLabel ?caps WHERE {
  VALUES ?team { wd:Q43310 wd:Q154408 wd:Q152424 wd:Q186524 }
  ?item p:P54 ?stmt .
  ?stmt ps:P54 ?team .
  OPTIONAL { ?stmt pq:P1350 ?caps }
  # Still current if any DE/DDR NT membership has no end date
  FILTER NOT EXISTS {
    VALUES ?openTeam { wd:Q43310 wd:Q154408 wd:Q152424 wd:Q186524 }
    ?item p:P54 ?openStmt .
    ?openStmt ps:P54 ?openTeam .
    FILTER NOT EXISTS { ?openStmt pq:P582 ?openEnd }
  }
  OPTIONAL { ?item wdt:P27 ?country . }
  FILTER NOT EXISTS { ?item wdt:P106 wd:Q82955 }
  FILTER NOT EXISTS { ?item wdt:P39 ?position }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en,de". }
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

  console.log("Querying Wikidata for former German internationals…")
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
        existingByName.country = existingByName.country || "Germany"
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
        : "Germany"

    const entry = {
      id,
      name,
      sport: "Football",
      country,
      club: null,
      wikidataId: qid,
      source: SOURCE,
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
