#!/usr/bin/env node
/**
 * Split athletes.generated.json into public static shards.
 * Writes public/data/athletes/{manifest,meta,hero-portraits,part-NNN}.json
 * so the browser can load the roster without a giant prerendered API page.
 */

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, "..")
const sourcePath = path.join(root, "src", "data", "athletes.generated.json")
const outDir = path.join(root, "public", "data", "athletes")
const SHARD_SIZE = 80
const HERO_LIMIT = 72

function pickHeroPortraits(athletes, limit = HERO_LIMIT) {
  const withImages = athletes.filter((a) => Boolean(a.imageUrl))
  const ranked = [...withImages].sort(
    (a, b) =>
      b.peakScore + b.iconScore - (a.peakScore + a.iconScore) ||
      String(a.name).localeCompare(String(b.name), "en")
  )

  const picked = []
  const seenSports = new Set()
  const used = new Set()

  for (const athlete of ranked) {
    if (picked.length >= Math.min(24, limit)) break
    if (seenSports.has(athlete.sport)) continue
    seenSports.add(athlete.sport)
    used.add(athlete.id)
    picked.push({
      id: athlete.id,
      name: athlete.name,
      sport: athlete.sport,
      imageUrl: athlete.imageUrl,
    })
  }

  for (const athlete of ranked) {
    if (picked.length >= limit) break
    if (used.has(athlete.id)) continue
    used.add(athlete.id)
    picked.push({
      id: athlete.id,
      name: athlete.name,
      sport: athlete.sport,
      imageUrl: athlete.imageUrl,
    })
  }

  return picked
}

function main() {
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`Missing ${sourcePath}`)
  }
  const payload = JSON.parse(fs.readFileSync(sourcePath, "utf8"))
  const athletes = payload.athletes || []
  fs.mkdirSync(outDir, { recursive: true })

  for (const file of fs.readdirSync(outDir)) {
    if (
      file.startsWith("part-") ||
      file === "manifest.json" ||
      file === "meta.json" ||
      file === "hero-portraits.json"
    ) {
      fs.unlinkSync(path.join(outDir, file))
    }
  }

  const parts = []
  for (let i = 0, part = 0; i < athletes.length; i += SHARD_SIZE, part++) {
    const slice = athletes.slice(i, i + SHARD_SIZE)
    const name = `part-${String(part).padStart(3, "0")}.json`
    fs.writeFileSync(path.join(outDir, name), JSON.stringify(slice))
    parts.push(name)
  }

  const scores = athletes.map((a) => Number(a.score) || 0)
  const avgIndex =
    scores.length === 0
      ? 0
      : Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)

  const manifest = {
    generatedAt: payload.generatedAt,
    formula: payload.formula,
    sources: payload.sources,
    parts,
    athleteCount: athletes.length,
  }
  fs.writeFileSync(
    path.join(outDir, "manifest.json"),
    JSON.stringify(manifest, null, 2)
  )
  fs.writeFileSync(
    path.join(outDir, "meta.json"),
    JSON.stringify(
      {
        count: athletes.length,
        avgIndex,
        generatedAt: payload.generatedAt,
      },
      null,
      2
    )
  )
  fs.writeFileSync(
    path.join(outDir, "hero-portraits.json"),
    JSON.stringify(pickHeroPortraits(athletes), null, 2)
  )

  console.log(
    `Sharded ${athletes.length} athletes into ${parts.length} parts -> ${outDir}`
  )
}

main()
