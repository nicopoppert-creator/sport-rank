import { readFile } from "node:fs/promises"
import path from "node:path"

import { NextResponse } from "next/server"

/**
 * Lightweight athletes index — full roster is served in small part files
 * under /api/athletes/part/[part] so no single ISR page exceeds host limits.
 */
export async function GET() {
  const manifestPath = path.join(
    process.cwd(),
    "src",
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
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  )
}
