import "server-only"

import { readFileSync } from "node:fs"
import path from "node:path"

export type HeroPortrait = {
  id: string
  name: string
  sport: string
  imageUrl: string
}

/**
 * Dense hero mosaic portraits are precomputed in public/data/athletes
 * so the homepage never pulls the full roster into a static page.
 */
export function getHeroPortraits(limit = 72): HeroPortrait[] {
  const filePath = path.join(
    process.cwd(),
    "public",
    "data",
    "athletes",
    "hero-portraits.json"
  )
  const portraits = JSON.parse(readFileSync(filePath, "utf8")) as HeroPortrait[]
  return portraits.slice(0, limit)
}
