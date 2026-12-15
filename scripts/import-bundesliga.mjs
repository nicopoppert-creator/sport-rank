#!/usr/bin/env node
/** @deprecated Prefer: node scripts/import-espn-league.mjs ger.1 bundesliga */
import { spawnSync } from "node:child_process"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const result = spawnSync(
  process.execPath,
  [path.join(root, "scripts", "import-espn-league.mjs"), "ger.1", "bundesliga"],
  { stdio: "inherit" }
)
process.exit(result.status ?? 1)
