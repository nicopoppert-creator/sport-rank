# Field Index

Cross-sport athlete ranking with scores from **1–100**, computed from **open data** plus a curated major-title catalog (not hand-scored opinions).

## Sport craft (per sport)

Expanded athlete cards also show a **sport craft** profile — technique/style
dimensions tailored to each sport in the index (all 30 sports). Examples:
Tennis (Serve, Forehand, Backhand, Volley, …), Football (Right/Left Foot,
Passing, Shot, Finishing, …), Biathlon (Skiing, Shooting, Endurance, Nerves, …),
Golf (Driving, Iron Play, Putting, …), and so on. Scores are modeled from open
ranking/title signals and **never** feed Peak, Current, or Sports Icon.

## Peak vs Current vs Sports Icon

Every athlete shows:

- **Peak** — pure sporting career-high (default sort)
- **Current (Now)** — only if still active; retired athletes show `—`
- **Sports Icon** — separate cultural score for popularity, reach, and influence (never feeds Peak or Current)

Active status comes from Wikidata (death date, work-period end, open club membership) and live ranking feeds.

### Peak (sport only)

Weighted sporting career-high:

| Weight | Dimension | Real metric |
| --- | --- | --- |
| 65% | Major Titles | Weighted titles from `data/title-catalog.json` (FIFA/UEFA/NBA/ATP/IOC/…) and Wikidata major patterns |
| 35% | World Standing | Best Wikidata ranking (P1352) when present; otherwise majors + awards only (no fame) |

Accolades (Wikidata P166) are shown on the card but **do not** feed Peak — honorary and media awards would otherwise outrank titles.

### Current (sport only, active athletes)

- With a **live** ATP / F1 / ESPN feed: mostly that standing (70%), plus soft age-curve form and title pedigree — **no** pageview nudge and **no** harsh age ceiling that ignores the live rank
- Without a live feed: peak standing × sport-specific age curve
- Always capped at Peak; retired players have no Current

### Sports Icon (fame / influence)

Separate index for cultural and commercial weight — **not** Peak:

| Weight | Signal |
| --- | --- |
| 40% | Brand power (`data/brand-catalog.json`, e.g. Jordan Brand = 100) |
| 22% | Notability (Wikidata sitelinks) |
| 15% | Public attention (English Wikipedia pageviews, ~90 days) |
| 10% | Career longevity (active elite years × career level from standing/majors) |
| 13% | Soft sporting influence (majors + peak standing) |

Athletes without a curated brand entry get a soft sitelinks proxy **capped below mega-brands**, so recent Wikipedia traffic cannot outrank Jordan Brand. Sort by **Sports Icon** when you want fame and commercial gravity, not pure sporting rank.

### Bio, peak moment, news & video

Each athlete card also shows:

- a **portrait** when Wikipedia/Wikidata has one (`npm run fetch-images`)
- a short **bio** (English Wikipedia intro extract, else Wikidata description)
- **peak year** and **signature game/event** for every athlete (curated finals where known, else dated majors / Wikidata, else rising-star season estimate). Refresh with `npm run apply-peaks`.
- **current news** headlines (Google News RSS, loaded when you expand a card)
- **YouTube** links (channel feed when Wikidata has P2397, otherwise highlight/peak-moment search links)
- **merch** shop links (Amazon search + Fanatics / official-store search). Set `AMAZON_ASSOCIATE_TAG` (and optionally `AMAZON_MARKETPLACE=de|com|uk`) as an app secret to earn Amazon Associates commissions on clicks that convert.

## Data sources

- Curated major-title catalog (`data/title-catalog.json`) — each title cites FIFA, UEFA, NBA, ATP, IOC, etc.
- Curated brand catalog (`data/brand-catalog.json`) — athlete brand / cultural-icon power for Sports Icon
- [Wikidata](https://www.wikidata.org/) (CC0)
- [Wikimedia Pageviews API](https://wikimedia.org/api/rest_v1/)
- [ATP singles ranking table on Commons](https://commons.wikimedia.org/wiki/Data:ATP_singles_ranking.tab) (CC0; upstream ATP Tour)
- [Jolpica F1 API](https://api.jolpi.ca/ergast/f1/current/driverStandings.json)
- [ESPN Sports Core API](https://sports.core.api.espn.com/) — NBA/WNBA PPG leaders; top scorers in big-five leagues, MLS, and UCL

Import every active squad from an ESPN soccer league (Bundesliga `ger.1`, Premier League `eng.1`, La Liga `esp.1`, Serie A `ita.1`, Süper Lig `tur.1`, Primeira Liga `por.1`, Brasileirão `bra.1`, …):

```bash
npm run import-brasileirao       # or: import-primeira-liga / import-super-lig / …
node scripts/fetch-athlete-data.mjs --only-missing
npm run apply-peaks
npm run fetch-images
npm run shard-athletes
```

Import **Grand Slam singles champions** (Wikipedia categories → Wikidata):

```bash
npm run import-grand-slam-winners
node scripts/fetch-athlete-data.mjs --only-missing
npm run apply-peaks
npm run fetch-images
npm run shard-athletes
```

Import **former national-team footballers** (Wikidata; no open national-team membership):

```bash
npm run import-ivorian-former-internationals  # or: import-moroccan-former-internationals / import-senegalese-former-internationals / …
node scripts/fetch-athlete-data.mjs --only-missing
npm run apply-peaks
npm run fetch-images
npm run shard-athletes
```

Refresh the full snapshot:

```bash
npm run fetch-data
```

Recompute Peak / Current / Icon from existing metrics (no network):

```bash
npm run recompute-scores
```

Rebuild only the title catalog:

```bash
npm run build-titles
```

## Visitor rankings & fan comments

Visitors can build a personal Top 10 under **Rank yourself**. Submissions are stored in Postgres (PGlite locally) and aggregated into a **Community** board with Borda points.

Expanded athlete cards also have a **Fan comments** box (name + short message, rate-limited).

## Run locally

```bash
npm install
npm run expand-roster   # optional: pull more athletes from Wikidata
npm run fetch-data      # refresh open-data scores
npm run dev
```

Open [http://127.0.0.1:3417](http://127.0.0.1:3417).

## Stack

Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Postgres / PGlite.
