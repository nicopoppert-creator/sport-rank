import "server-only"

import { dataBundle } from "@/lib/athletes-data"

const scores = dataBundle.athletes.map((athlete) => athlete.score)

export const athletesMeta = {
  count: dataBundle.athletes.length,
  avgIndex: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length),
  generatedAt: dataBundle.generatedAt,
}
