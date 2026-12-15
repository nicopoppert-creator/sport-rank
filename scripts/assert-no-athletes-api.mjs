#!/usr/bin/env node
/**
 * Guardrail: /api/athletes must never return the full roster (host ISR limit).
 * Shards live under public/data/athletes and are loaded by the client.
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const routePath = path.join(root, "src", "app", "api", "athletes", "route.ts")
const shards = path.join(root, "public", "data", "athletes", "manifest.json")
const legacyImporter = path.join(
  root,
  "src",
  "lib",
  "athletes-shards.generated.ts"
)

if (!fs.existsSync(shards)) {
  console.error(
    "assert-no-athletes-api: missing public/data/athletes/manifest.json"
  )
  process.exit(1)
}

if (fs.existsSync(routePath)) {
  const src = fs.readFileSync(routePath, "utf8")
  if (
    src.includes("dataBundle") ||
    src.includes("athletesBundle") ||
    src.includes("athletes-data")
  ) {
    console.error(
      "assert-no-athletes-api: /api/athletes must not import the full roster"
    )
    process.exit(1)
  }
}

if (fs.existsSync(legacyImporter)) {
  const src = fs.readFileSync(legacyImporter, "utf8")
  if (src.includes("part-000") || src.includes("@/data/athletes/part-")) {
    console.error(
      "assert-no-athletes-api: athletes-shards.generated.ts must not import part JSON"
    )
    process.exit(1)
  }
}

console.log("assert-no-athletes-api: ok")
