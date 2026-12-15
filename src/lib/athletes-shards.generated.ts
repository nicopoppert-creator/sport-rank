/* Compatibility stub — must not import part-*.json (that bloated ISR pages).
 * Runtime roster loading lives in athletes-data.ts from public/data/athletes.
 */
import type { Athlete, AthletesBundle } from "@/lib/athletes"

export const athletesBundle: AthletesBundle = {
  generatedAt: "1970-01-01T00:00:00.000Z",
  formula: {
    overall: "stub",
    normalization: "stub",
    dimensions: {},
  },
  sources: [],
  athletes: [] as Athlete[],
}
