import "server-only"

import { readFileSync } from "node:fs"
import path from "node:path"

import type { Athlete, AthletesBundle } from "@/lib/athletes"

type Manifest = {
  generatedAt: string
  formula: AthletesBundle["formula"]
  sources: AthletesBundle["sources"]
  parts: string[]
  athleteCount: number
}

function athletesDir() {
  return path.join(process.cwd(), "public", "data", "athletes")
}

function loadBundle(): AthletesBundle {
  const dir = athletesDir()
  const manifest = JSON.parse(
    readFileSync(path.join(dir, "manifest.json"), "utf8")
  ) as Manifest

  const athletes: Athlete[] = []
  for (const part of manifest.parts) {
    const chunk = JSON.parse(
      readFileSync(path.join(dir, part), "utf8")
    ) as Athlete[]
    athletes.push(...chunk)
  }

  return {
    generatedAt: manifest.generatedAt,
    formula: manifest.formula,
    sources: manifest.sources,
    athletes,
  }
}

export const dataBundle: AthletesBundle = loadBundle()
export const athletes = dataBundle.athletes as Athlete[]

export function findAthleteById(id: string): Athlete | undefined {
  return athletes.find((athlete) => athlete.id === id)
}
