import "server-only"

import generated from "@/data/athletes.generated.json"
import type { Athlete, AthletesBundle } from "@/lib/athletes"

export const dataBundle = generated as AthletesBundle
export const athletes = dataBundle.athletes as Athlete[]

export function findAthleteById(id: string): Athlete | undefined {
  return athletes.find((athlete) => athlete.id === id)
}
