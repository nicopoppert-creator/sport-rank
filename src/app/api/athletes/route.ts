import { readFile } from "node:fs/promises"
import path from "node:path"

import { connection, NextResponse } from "next/server"

/**
 * Manifest only — never the full roster. The board loads shards from
 * /data/athletes/*.json. Kept tiny so hosting ISR limits stay safe.
 */
export async function GET() {
  await connection()

  const manifestPath = path.join(
    process.cwd(),
    "public",
    "data",
    "athletes",
    "manifest.json"
  )
  const manifest = JSON.parse(await readFile(manifestPath, "utf8")) as {
    generatedAt: string
    formula: unknown
    sources: unknown
    parts: string[]
    athleteCount: number
  }

  return NextResponse.json(
    {
      generatedAt: manifest.generatedAt,
      formula: manifest.formula,
      sources: manifest.sources,
      athleteCount: manifest.athleteCount,
      parts: manifest.parts,
      shardBase: "/data/athletes",
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  )
}
