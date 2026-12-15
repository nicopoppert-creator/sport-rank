import { readFile } from "node:fs/promises"
import path from "node:path"

import { NextResponse } from "next/server"

const PART_RE = /^part-\d{3}\.json$/

type Ctx = { params: Promise<{ part: string }> }

export async function GET(_request: Request, context: Ctx) {
  const { part: raw } = await context.params
  const part = decodeURIComponent(raw || "")
  if (!PART_RE.test(part)) {
    return NextResponse.json({ error: "Invalid part" }, { status: 400 })
  }

  const filePath = path.join(
    process.cwd(),
    "src",
    "data",
    "athletes",
    part
  )

  try {
    const rawJson = await readFile(filePath, "utf8")
    return new NextResponse(rawJson, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    })
  } catch {
    return NextResponse.json({ error: "Part not found" }, { status: 404 })
  }
}
