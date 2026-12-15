#!/usr/bin/env node
/**
 * Import every tennis player who has won a Grand Slam singles title.
 * Source: English Wikipedia categories for men's and women's GS singles champions,
 * resolved to Wikidata QIDs.
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const rosterPath = path.join(root, "data", "roster.json")
const denylistPath = path.join(root, "data", "roster-denylist.json")
const UA = "FieldIndex/1.0 (grand-slam winners; https://cursor.com)"
const SOURCE = "wikipedia-grand-slam-singles-champions"

const CATEGORIES = [
  "Category:Grand_Slam_(tennis)_champions_in_men's_singles",
  "Category:Grand_Slam_(tennis)_champions_in_women's_singles",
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

function loadDenylist() {
  if (!fs.existsSync(denylistPath)) return { ids: new Set(), qids: new Set() }
  const raw = JSON.parse(fs.readFileSync(denylistPath, "utf8"))
  return {
    ids: new Set((Array.isArray(raw) ? raw : raw.ids || []).map(String)),
    qids: new Set((raw.wikidataIds || []).map(String)),
  }
}

async function wikiJson(params) {
  const url =
    "https://en.wikipedia.org/w/api.php?" +
    new URLSearchParams({ ...params, format: "json" })
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/json" },
    })
    if (res.ok) return res.json()
    await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)))
  }
  throw new Error(`Wikipedia API failed for ${params.action}`)
}

async function categoryMembers(cmtitle) {
  const titles = []
  let cont = null
  do {
    const params = {
      action: "query",
      list: "categorymembers",
      cmtitle,
      cmlimit: "500",
      cmtype: "page",
    }
    if (cont) params.cmcontinue = cont
    const data = await wikiJson(params)
    for (const row of data.query?.categorymembers || []) {
      const title = row.title
      if (!title) continue
      if (title.startsWith("List of ")) continue
      if (title.startsWith("Category:")) continue
      titles.push(title)
    }
    cont = data.continue?.cmcontinue || null
    await new Promise((r) => setTimeout(r, 200))
  } while (cont)
  return titles
}

async function resolveWikidataIds(titles) {
  const map = new Map()
  for (let i = 0; i < titles.length; i += 40) {
    const chunk = titles.slice(i, i + 40)
    const data = await wikiJson({
      action: "query",
      prop: "pageprops",
      ppprop: "wikibase_item",
      titles: chunk.join("|"),
      redirects: "1",
    })
    const pages = data.query?.pages || {}
    for (const page of Object.values(pages)) {
      const title = page.title
      const qid = page.pageprops?.wikibase_item
      if (title && qid) map.set(title, qid)
    }
    await new Promise((r) => setTimeout(r, 200))
  }
  return map
}

function displayName(title) {
  // "James Anderson (tennis)" -> "James Anderson"
  return title.replace(/\s*\([^)]*\)\s*$/, "").trim()
}

async function main() {
  const denylist = loadDenylist()
  const roster = JSON.parse(fs.readFileSync(rosterPath, "utf8"))
  const byQid = new Set(roster.map((a) => a.wikidataId).filter(Boolean))
  const byId = new Set(roster.map((a) => a.id))
  const byName = new Map(roster.map((a) => [a.name.toLowerCase(), a]))

  const allTitles = new Set()
  for (const cat of CATEGORIES) {
    console.log(`Fetching ${cat}…`)
    const titles = await categoryMembers(cat)
    console.log(`  ${titles.length} pages`)
    for (const t of titles) allTitles.add(t)
  }
  const titles = [...allTitles].sort()
  console.log(`Unique champion pages: ${titles.length}`)

  const qids = await resolveWikidataIds(titles)
  console.log(`Resolved Wikidata IDs: ${qids.size}`)

  let added = 0
  let skippedExisting = 0
  const additions = []

  for (const title of titles) {
    const name = displayName(title)
    if (!name) continue
    const qid = qids.get(title) || null
    if (qid && denylist.qids.has(qid)) continue
    if (qid && byQid.has(qid)) {
      skippedExisting += 1
      continue
    }
    const existing = byName.get(name.toLowerCase())
    if (existing) {
      if (!existing.wikidataId && qid) existing.wikidataId = qid
      if (existing.sport !== "Tennis") {
        // Keep curated sport if already set to Tennis; otherwise upgrade unknowns carefully
      }
      if (qid) byQid.add(qid)
      skippedExisting += 1
      continue
    }

    let id = slugify(name)
    if (!id || denylist.ids.has(id)) continue
    if (byId.has(id)) id = qid ? `${id}-${qid.toLowerCase()}` : `${id}-tennis`
    if (byId.has(id) || denylist.ids.has(id)) continue

    const entry = {
      id,
      name,
      sport: "Tennis",
      country: "Unknown",
      club: null,
      wikidataId: qid,
      source: SOURCE,
      wikipediaTitle: title,
    }
    roster.push(entry)
    additions.push(entry)
    byId.add(id)
    byName.set(name.toLowerCase(), entry)
    if (qid) byQid.add(qid)
    added += 1
  }

  fs.writeFileSync(rosterPath, JSON.stringify(roster, null, 2) + "\n")
  console.log(
    `Done. added=${added} skippedExisting=${skippedExisting} roster=${roster.length}`
  )
  console.log(
    `Sample new: ${additions
      .slice(0, 10)
      .map((a) => a.name)
      .join(", ")}`
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
