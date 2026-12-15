import "server-only"

import type { Athlete, AthletesBundle } from "@/lib/athletes"
import { athletesBundle } from "@/lib/athletes-shards.generated"

export const dataBundle: AthletesBundle = athletesBundle
export const athletes = dataBundle.athletes as Athlete[]

export function findAthleteById(id: string): Athlete | undefined {
  return athletes.find((athlete) => athlete.id === id)
}
