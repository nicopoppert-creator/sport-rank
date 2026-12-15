#!/usr/bin/env node
/**
 * Recompute Peak / Current / Sports Icon from existing athlete metrics
 * (no network). Writes athletes.generated.json and re-shards.
 */

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { spawnSync } from "node:child_process"

import { FORMULA, scoreRoster } from "./lib/scoring.mjs"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, "..")
const sourcePath = path.join(root, "src", "data", "athletes.generated.json")

function main() {
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`Missing ${sourcePath}`)
  }
  const payload = JSON.parse(fs.readFileSync(sourcePath, "utf8"))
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
  const topIcon = [...athletes]
    .sort((a, b) => b.iconScore - a.iconScore || a.name.localeCompare(b.name))
    .slice(0, 5)
    .map((a) => `${a.name}=${a.iconScore}`)
    .join(", ")
  console.log(
    `Recomputed ${athletes.length} athletes. Federer peak=${fed?.peakScore} now=${fed?.currentScore ?? "—"} icon=${fed?.iconScore}; Djokovic peak=${djok?.peakScore} now=${djok?.currentScore ?? "—"} icon=${djok?.iconScore}; Jordan icon=${jordan?.iconScore} brand=${jordan?.metrics?.brandScore}`
  )
  console.log(`Top Icon: ${topIcon}`)

  const shard = spawnSync("node", ["scripts/shard-athletes.mjs"], {
    cwd: root,
    stdio: "inherit",
  })
  if (shard.status !== 0) process.exit(shard.status || 1)
}

main()
