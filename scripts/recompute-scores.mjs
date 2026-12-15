#!/usr/bin/env node
/**
 * Recompute Peak / Current / Sports Icon from existing athlete metrics
 * (no network). Merges curated title-catalog majors into metrics first,
 * then scores and re-shards.
 */

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { spawnSync } from "node:child_process"

import { FORMULA, scoreRoster } from "./lib/scoring.mjs"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, "..")
const sourcePath = path.join(root, "src", "data", "athletes.generated.json")
const catalogPath = path.join(root, "data", "title-catalog.json")

function applyCatalogMajors(athletes, catalog) {
  const entries = catalog?.athletes || {}
  let updated = 0
  for (const athlete of athletes) {
    const entry = entries[athlete.id]
    if (!entry) continue
    const catalogMajorPoints = Number(entry.majorPoints) || 0
    const catalogMajorCount = Number(entry.majorCount) || 0
    if (catalogMajorPoints <= 0 && catalogMajorCount <= 0) continue

    const metrics = athlete.metrics || {}
    const wikidataMajorCount = Number(metrics.wikidataMajorCount) || 0
    const prevPoints = Number(metrics.majorPoints) || 0
    const majorPoints = Math.max(prevPoints, catalogMajorPoints)
    const majorAwardCount = Math.max(
      Number(metrics.majorAwardCount) || 0,
      catalogMajorCount,
      wikidataMajorCount
    )
    const sampleMajors = (entry.majors || [])
      .map(
        (m) =>
          `${m.title}${m.count ? ` ×${m.count}` : m.year ? ` (${m.year})` : ""} [${m.source}]`
      )
      .slice(0, 12)

    athlete.metrics = {
      ...metrics,
      majorPoints,
      majorAwardCount,
      catalogMajorCount,
      catalogMajorPoints,
      sampleMajors:
        sampleMajors.length > 0 ? sampleMajors : metrics.sampleMajors || [],
    }

    if (entry.peakMoment?.year && entry.peakMoment?.game) {
      athlete.peakYear = entry.peakMoment.year
      athlete.peakGame = entry.peakMoment.game
      athlete.peakMomentSource = `Curated peak moment (${entry.peakMoment.source || "title catalog"})`
    }

    if (majorPoints !== prevPoints) updated += 1
  }
  return updated
}

function main() {
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`Missing ${sourcePath}`)
  }
  if (!fs.existsSync(catalogPath)) {
    throw new Error(`Missing ${catalogPath}. Run: npm run build-titles`)
  }

  const payload = JSON.parse(fs.readFileSync(sourcePath, "utf8"))
  const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"))
  const catalogHits = applyCatalogMajors(payload.athletes || [], catalog)
  console.log(
    `Applied title catalog to ${catalogHits} athletes with raised major points (${Object.keys(catalog.athletes || {}).length} catalog entries).`
  )

  const athletes = scoreRoster(payload.athletes || [])
  athletes.sort((a, b) => b.peakScore - a.peakScore || a.name.localeCompare(b.name))

  const next = {
    ...payload,
    generatedAt: new Date().toISOString(),
    formula: { ...FORMULA },
    athletes,
  }
  fs.writeFileSync(sourcePath, JSON.stringify(next, null, 2))

  const fed = athletes.find((a) => a.id === "federer")
  const djok = athletes.find((a) => a.id === "djokovic")
  const jordan = athletes.find((a) => a.id === "jordan")
  const vandijk = athletes.find((a) => a.id === "van-dijk")
  const topIcon = [...athletes]
    .sort((a, b) => b.iconScore - a.iconScore || a.name.localeCompare(b.name))
    .slice(0, 5)
    .map((a) => `${a.name}=${a.iconScore}`)
    .join(", ")
  console.log(
    `Recomputed ${athletes.length} athletes. Federer peak=${fed?.peakScore} now=${fed?.currentScore ?? "—"} icon=${fed?.iconScore}; Djokovic peak=${djok?.peakScore} now=${djok?.currentScore ?? "—"} icon=${djok?.iconScore}; Jordan icon=${jordan?.iconScore} brand=${jordan?.metrics?.brandScore}`
  )
  console.log(
    `Van Dijk peak=${vandijk?.peakScore} majors=${vandijk?.skills?.majors} standing=${vandijk?.skills?.standing} majorPoints=${vandijk?.metrics?.majorPoints}`
  )
  console.log(`Top Icon: ${topIcon}`)

  const shard = spawnSync("node", ["scripts/shard-athletes.mjs"], {
    cwd: root,
    stdio: "inherit",
  })
  if (shard.status !== 0) process.exit(shard.status || 1)
}

main()
