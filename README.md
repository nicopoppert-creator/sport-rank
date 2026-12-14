# Field Index

Cross-sport athlete ranking with an overall score from **1–100**, computed from **open data** (not hand-scored opinions).

## Scoring dimensions

Equal-weight average of:

| Dimension | Real metric |
| --- | --- |
| World Standing | ATP / F1 rank when available; otherwise Wikidata accolades proxy |
| Accolades | Wikidata `award received` (P166) count |
| Major Titles | Subset of those awards matching major-title label patterns |
| Notability | Wikidata sitelinks count |
| Public Attention | English Wikipedia pageviews (~90 days) |
| Longevity | Years since age 18 from Wikidata birth date (capped at 30) |

Counts use log-scale min-max across the roster; longevity is linear min-max; ranks use a log conversion.

## Data sources

- [Wikidata](https://www.wikidata.org/) (CC0)
- [Wikimedia Pageviews API](https://wikimedia.org/api/rest_v1/)
- [ATP singles ranking table on Commons](https://commons.wikimedia.org/wiki/Data:ATP_singles_ranking.tab) (CC0; upstream ATP Tour)
- [Jolpica F1 API](https://api.jolpi.ca/ergast/f1/current/driverStandings.json)

Refresh the snapshot:

```bash
npm run fetch-data
```

## Run locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:3417](http://127.0.0.1:3417).

## Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui
