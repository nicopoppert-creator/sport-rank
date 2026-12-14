# Field Index

Cross-sport athlete ranking with an overall score from **1–100**, computed from **open data** plus a curated major-title catalog (not hand-scored opinions).

## Peak vs current

Every athlete shows:

- **Peak level** — career-high index (default sort)
- **Current level** — only if still active; otherwise shown as `—` / retired

Active status comes from Wikidata (death date, work-period end, open club membership) and live ranking feeds.

### Peak dimensions

Equal-weight average of:

| Dimension | Real metric |
| --- | --- |
| World Standing | Best Wikidata ranking (P1352) when present; otherwise blend of notability + major titles + awards |
| Accolades | Wikidata `award received` (P166) count |
| Major Titles | Weighted titles from `data/title-catalog.json` (FIFA/UEFA/NBA/ATP/IOC/…) and Wikidata major patterns |
| Notability | Wikidata sitelinks count |
| Public Attention | English Wikipedia pageviews (~90 days) — context / small current nudge only |
| Longevity | Years since age 18 from Wikidata birth date (capped at 30) |

### Current dimensions (active only)

Average of current standing (live ATP/F1 rank, ESPN NBA/WNBA PPG or football league/UCL scorers, or peak standing × sport age curve), age-curve form, and pedigree × form. After prime age, current is capped **below** peak — Wikipedia fame alone cannot keep Messi/Ronaldo at all-time level.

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
- [Wikidata](https://www.wikidata.org/) (CC0)
- [Wikimedia Pageviews API](https://wikimedia.org/api/rest_v1/)
- [ATP singles ranking table on Commons](https://commons.wikimedia.org/wiki/Data:ATP_singles_ranking.tab) (CC0; upstream ATP Tour)
- [Jolpica F1 API](https://api.jolpi.ca/ergast/f1/current/driverStandings.json)
- [ESPN Sports Core API](https://sports.core.api.espn.com/) — NBA/WNBA PPG leaders; top scorers in big-five leagues, MLS, and UCL

Refresh the snapshot:

```bash
npm run fetch-data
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

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui
