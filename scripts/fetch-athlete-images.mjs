#!/usr/bin/env node
/**
 * Attach portrait URLs to athletes.generated.json.
 *
 * Priority:
 * 1. English Wikipedia page image (pageimages API)
 * 2. Wikidata P18 → Commons Special:FilePath thumbnail
 *
 * Safe to re-run; only fills/updates imageUrl + imageSource.
 */

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, "..")
const outPath = path.join(root, "src", "data", "athletes.generated.json")
const UA = "FieldIndex/1.0 (open-data ranking demo; https://cursor.com)"

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function fetchJson(url, { retries = 4 } = {}) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/json" },
    })
    if (res.status === 429 || res.status >= 500) {
      await sleep(8_000 * (attempt + 1))
      continue
    }
    if (!res.ok) {
      const text = await res.text()
      throw new Error(`${res.status} ${url}\n${text.slice(0, 180)}`)
    }
    return res.json()
  }
  throw new Error(`Failed after retries: ${url}`)
}

function cleanThumbUrl(url) {
  if (!url) return null
  try {
    const u = new URL(url)
    // Drop tracking params Wikimedia sometimes appends.
    u.searchParams.delete("utm_source")
    u.searchParams.delete("utm_campaign")
    u.searchParams.delete("utm_content")
    return u.toString()
  } catch {
    return url
  }
}

function commonsFilePathUrl(filename, width = 240) {
  if (!filename) return null
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(
    filename
  )}?width=${width}`
}

async function fetchWikipediaThumbnails(titles) {
  const byTitle = new Map()
  const unique = [...new Set(titles.filter(Boolean))]
  const chunkSize = 40
  for (let i = 0; i < unique.length; i += chunkSize) {
    const chunk = unique.slice(i, i + chunkSize)
    const url =
      "https://en.wikipedia.org/w/api.php?" +
      new URLSearchParams({
        action: "query",
        titles: chunk.join("|"),
        prop: "pageimages",
        piprop: "thumbnail",
        pithumbsize: "240",
        format: "json",
        origin: "*",
      })
    await sleep(120)
    const data = await fetchJson(url)
    for (const page of Object.values(data?.query?.pages || {})) {
      if (!page?.title) continue
      const src = cleanThumbUrl(page.thumbnail?.source)
      if (src) byTitle.set(page.title, src)
    }
    process.stdout.write(
      `\rWikipedia thumbs ${Math.min(i + chunkSize, unique.length)}/${unique.length}`
    )
  }
  if (unique.length) process.stdout.write("\n")
  return byTitle
}

async function fetchWikidataP18(ids) {
  const byId = new Map()
  const unique = [...new Set(ids.filter(Boolean))]
  const chunkSize = 50
  for (let i = 0; i < unique.length; i += chunkSize) {
    const chunk = unique.slice(i, i + chunkSize)
    const url =
      "https://www.wikidata.org/w/api.php?" +
      new URLSearchParams({
        action: "wbgetentities",
        ids: chunk.join("|"),
        props: "claims",
        format: "json",
        origin: "*",
      })
    await sleep(150)
    const data = await fetchJson(url)
    for (const [id, entity] of Object.entries(data?.entities || {})) {
      const filename = entity?.claims?.P18?.[0]?.mainsnak?.datavalue?.value
      if (typeof filename === "string" && filename.trim()) {
        byId.set(id, commonsFilePathUrl(filename.trim(), 240))
      }
    }
    process.stdout.write(
      `\rWikidata P18 ${Math.min(i + chunkSize, unique.length)}/${unique.length}`
    )
  }
  if (unique.length) process.stdout.write("\n")
  return byId
}

async function main() {
  if (!fs.existsSync(outPath)) {
    throw new Error(`Missing ${outPath}. Run npm run fetch-data first.`)
  }
  const payload = JSON.parse(fs.readFileSync(outPath, "utf8"))
  const athletes = payload.athletes || []
  console.log(`Athletes: ${athletes.length}`)

  const wikiThumbs = await fetchWikipediaThumbnails(
    athletes.map((a) => a.wikipediaTitle).filter(Boolean)
  )
  console.log(`Wikipedia page images: ${wikiThumbs.size}`)

  const needP18 = athletes.filter(
    (a) => a.wikidataId && !(a.wikipediaTitle && wikiThumbs.has(a.wikipediaTitle))
  )
  const p18 = await fetchWikidataP18(needP18.map((a) => a.wikidataId))
  console.log(`Wikidata P18 fallbacks resolved: ${p18.size}`)

  let filled = 0
  let fromWiki = 0
  let fromP18 = 0
  for (const athlete of athletes) {
    let imageUrl = null
    let imageSource = null
    if (athlete.wikipediaTitle && wikiThumbs.has(athlete.wikipediaTitle)) {
      imageUrl = wikiThumbs.get(athlete.wikipediaTitle)
      imageSource = "English Wikipedia page image"
      fromWiki++
    } else if (athlete.wikidataId && p18.has(athlete.wikidataId)) {
      imageUrl = p18.get(athlete.wikidataId)
      imageSource = "Wikidata P18 via Wikimedia Commons"
      fromP18++
    }
    athlete.imageUrl = imageUrl
    athlete.imageSource = imageSource
    if (imageUrl) filled++
  }

  // Keep formula/sources docs honest for the snapshot.
  if (Array.isArray(payload.sources)) {
    const hasWikiImg = payload.sources.some((s) =>
      /wikipedia page image/i.test(s.name || "")
    )
    if (!hasWikiImg) {
      payload.sources.push({
        name: "English Wikipedia / Wikimedia Commons portraits",
        license: "Varies by file (often CC BY-SA); attribution via source page",
        url: "https://en.wikipedia.org/",
        usedFor: ["athlete portrait thumbnails on ranking cards"],
      })
    }
  }

  payload.generatedAt = new Date().toISOString()
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2))
  console.log(
    `Wrote portraits: ${filled}/${athletes.length} (wiki ${fromWiki}, P18 ${fromP18}) -> ${outPath}`
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
