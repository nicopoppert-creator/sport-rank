/**
 * Expand data/roster.json with more athletes from Wikidata SPARQL.
 * Dedupes by wikidataId and id slug.
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const rosterPath = path.join(root, "data", "roster.json")
const denylistPath = path.join(root, "data", "roster-denylist.json")
const UA = "FieldIndex/1.0 (roster expansion; https://cursor.com)"

/** Exclude politicians so college-sport presidents don't enter the ranking. */
function withAthleteGuards(query) {
  const guard = `
        FILTER NOT EXISTS { ?item wdt:P106 wd:Q82955 } # politician
        FILTER NOT EXISTS { ?item wdt:P39 ?position } # held public office
  `
  if (query.includes("FILTER NOT EXISTS { ?item wdt:P106 wd:Q82955 }")) {
    return query
  }
  return query.replace(
    /SERVICE wikibase:label/i,
    `${guard}        SERVICE wikibase:label`
  )
}

const SPORT_QUERIES = [
  {
    sport: "Football",
    limit: 220,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q937857 .
        ?item wdt:P166 ?award .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 220`,
  },
  {
    sport: "Basketball",
    limit: 120,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q3665646 .
        ?item wdt:P166 ?award .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 120`,
  },
  {
    sport: "Tennis",
    limit: 100,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q10833314 .
        ?item wdt:P166 ?award .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 100`,
  },
  {
    sport: "Athletics",
    limit: 100,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q11513337 .
        ?item wdt:P166 ?award .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 100`,
  },
  {
    sport: "Swimming",
    limit: 80,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q11336312 .
        ?item wdt:P166 ?award .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 80`,
  },
  {
    sport: "Boxing",
    limit: 60,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q11338576 .
        ?item wdt:P166 ?award .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 60`,
  },
  {
    sport: "Formula 1",
    limit: 60,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q10841764 .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 60`,
  },
  {
    sport: "Cycling",
    limit: 70,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q2309784 .
        ?item wdt:P166 ?award .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 70`,
  },
  {
    sport: "Golf",
    limit: 50,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q11303721 .
        ?item wdt:P166 ?award .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 50`,
  },
  {
    sport: "Ice Hockey",
    limit: 50,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q11774891 .
        ?item wdt:P166 ?award .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 50`,
  },
  {
    sport: "MMA",
    limit: 40,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q114466 .
        OPTIONAL { ?item wdt:P27 ?country . }
        ?item wikibase:sitelinks ?links .
        FILTER(?links >= 20)
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 40`,
  },
  {
    sport: "Cricket",
    limit: 50,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q12299841 .
        ?item wdt:P166 ?award .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 50`,
  },
  {
    sport: "American Football",
    limit: 50,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q19204627 .
        ?item wdt:P166 ?award .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 50`,
  },
  {
    sport: "Baseball",
    limit: 40,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q10871364 .
        ?item wdt:P166 ?award .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 40`,
  },
  {
    sport: "Rugby",
    limit: 40,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        VALUES ?occ { wd:Q14089670 wd:Q1339255 }
        ?item wdt:P106 ?occ .
        ?item wdt:P166 ?award .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 40`,
  },
  {
    sport: "Gymnastics",
    limit: 40,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q13381572 .
        ?item wdt:P166 ?award .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 40`,
  },
  {
    sport: "Alpine Skiing",
    limit: 30,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q4144610 .
        OPTIONAL { ?item wdt:P27 ?country . }
        ?item wikibase:sitelinks ?links .
        FILTER(?links >= 15)
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 30`,
  },
  {
    sport: "Volleyball",
    limit: 30,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q15117302 .
        ?item wdt:P166 ?award .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 30`,
  },
  {
    sport: "Handball",
    limit: 25,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q12840545 .
        ?item wdt:P166 ?award .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 25`,
  },
  {
    sport: "Surfing",
    limit: 25,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q13561328 .
        OPTIONAL { ?item wdt:P27 ?country . }
        ?item wikibase:sitelinks ?links .
        FILTER(?links >= 8)
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 25`,
  },
  {
    sport: "Skateboarding",
    limit: 20,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q17596659 .
        OPTIONAL { ?item wdt:P27 ?country . }
        ?item wikibase:sitelinks ?links .
        FILTER(?links >= 6)
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 20`,
  },
  {
    sport: "Wrestling",
    limit: 30,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q14128148 .
        ?item wdt:P166 ?award .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 30`,
  },
  {
    sport: "Weightlifting",
    limit: 25,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q13381376 .
        ?item wdt:P166 ?award .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 25`,
  },
  {
    sport: "Badminton",
    limit: 25,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q13141064 .
        ?item wdt:P166 ?award .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 25`,
  },
  {
    sport: "Table Tennis",
    limit: 25,
    query: `
      SELECT DISTINCT ?item ?itemLabel ?countryLabel WHERE {
        ?item wdt:P106 wd:Q13382576 .
        ?item wdt:P166 ?award .
        OPTIONAL { ?item wdt:P27 ?country . }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 25`,
  },
]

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
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "application/sparql-results+json" },
  })
  if (!res.ok) {
    throw new Error(`SPARQL ${res.status}: ${await res.text()}`)
  }
  return res.json()
}

async function main() {
  const denylist = fs.existsSync(denylistPath)
    ? JSON.parse(fs.readFileSync(denylistPath, "utf8"))
    : { ids: [], wikidataIds: [] }
  const blockedIds = new Set(denylist.ids || [])
  const blockedQids = new Set(denylist.wikidataIds || [])

  let roster = JSON.parse(fs.readFileSync(rosterPath, "utf8")).filter(
    (a) => !blockedIds.has(a.id) && !blockedQids.has(a.wikidataId)
  )
  const byQid = new Set(roster.map((a) => a.wikidataId).filter(Boolean))
  const byId = new Set(roster.map((a) => a.id))
  let added = 0

  for (const sportQuery of SPORT_QUERIES) {
    process.stdout.write(`Query ${sportQuery.sport}... `)
    let data
    try {
      data = await sparql(withAthleteGuards(sportQuery.query))
    } catch (error) {
      console.log(`failed: ${error.message}`)
      await new Promise((r) => setTimeout(r, 2000))
      continue
    }
    let sportAdded = 0
    for (const row of data.results?.bindings || []) {
      const qid = qidFromUri(row.item?.value)
      const name = row.itemLabel?.value
      if (!qid || !name || (name.includes("Q") && /^Q\d+$/.test(name))) continue
      if (blockedQids.has(qid)) continue
      if (byQid.has(qid)) continue
      let id = slugify(name)
      if (!id || blockedIds.has(id)) continue
      if (byId.has(id)) id = `${id}-${qid.toLowerCase()}`
      if (byId.has(id)) continue
      const country =
        row.countryLabel?.value && !/^Q\d+$/.test(row.countryLabel.value)
          ? row.countryLabel.value
          : "Unknown"
      roster.push({
        id,
        name,
        sport: sportQuery.sport,
        country,
        club: null,
        wikidataId: qid,
      })
      byQid.add(qid)
      byId.add(id)
      added += 1
      sportAdded += 1
    }
    console.log(`+${sportAdded}`)
    await new Promise((r) => setTimeout(r, 800))
  }

  fs.writeFileSync(rosterPath, JSON.stringify(roster, null, 2) + "\n")
  console.log(`Done. Added ${added}. Total roster: ${roster.length}`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
