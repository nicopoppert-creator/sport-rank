import "server-only"

import { readFileSync } from "node:fs"
import path from "node:path"

type AthletesMeta = {
  count: number
  avgIndex: number
  generatedAt: string
}

function loadMeta(): AthletesMeta {
  const filePath = path.join(
    process.cwd(),
    "public",
    "data",
    "athletes",
    "meta.json"
  )
  return JSON.parse(readFileSync(filePath, "utf8")) as AthletesMeta
}

export const athletesMeta: AthletesMeta = loadMeta()
