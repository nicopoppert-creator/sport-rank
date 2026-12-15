#!/usr/bin/env node
/**
 * Guardrail: a prerendered /api/athletes page exceeds host ISR body limits.
 * The roster must be served as static files under public/data/athletes.
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const banned = path.join(root, "src", "app", "api", "athletes")
const shards = path.join(root, "public", "data", "athletes", "manifest.json")

if (fs.existsSync(banned)) {
  console.error(
    "assert-no-athletes-api: remove src/app/api/athletes — it prerenders over the host size limit."
  )
  process.exit(1)
}

if (!fs.existsSync(shards)) {
  console.error(
    "assert-no-athletes-api: missing public/data/athletes/manifest.json (run npm run shard-athletes)."
  )
  process.exit(1)
}

console.log("assert-no-athletes-api: ok")
