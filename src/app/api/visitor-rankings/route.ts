import { NextResponse } from "next/server"

import { sql } from "@/lib/db"
import {
  aggregateCommunity,
  sanitizeAthleteIds,
  sanitizeDisplayName,
} from "@/lib/visitor-rankings"
import {
  consumeWriteBudget,
  newVisitorId,
  requireVisitorId,
  sameOriginWriteAllowed,
  visitorCookie,
  withVisitorCookie,
} from "@/lib/visitor"

type RankingRow = {
  visitor_id: string
  display_name: string
  athlete_ids: string[]
  updated_at: string
}

export async function GET(request: Request) {
  const visitorId = visitorCookie(request) || newVisitorId()
  const rows = await sql<RankingRow>(
    `select visitor_id, display_name, athlete_ids, updated_at::text
     from visitor_rankings
     order by updated_at desc
     limit 500`
  )
  const mine = rows.find((r) => r.visitor_id === visitorId) || null
  const community = aggregateCommunity(rows.map((r) => r.athlete_ids))
  const response = NextResponse.json(
    {
      submissionCount: rows.length,
      mine: mine
        ? {
            displayName: mine.display_name,
            athleteIds: mine.athlete_ids,
            updatedAt: mine.updated_at,
          }
        : null,
      community,
      recent: rows.slice(0, 12).map((r) => ({
        displayName: r.display_name,
        athleteIds: r.athlete_ids,
        updatedAt: r.updated_at,
      })),
    },
    { headers: { "cache-control": "private, no-store" } }
  )
  if (!visitorCookie(request)) withVisitorCookie(response, visitorId)
  return response
}

export async function POST(request: Request) {
  if (!sameOriginWriteAllowed(request)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 })
  }

  const visitorId = requireVisitorId(request)
  if (!visitorId) {
    return NextResponse.json(
      {
        error: "session_required",
        hint: "Open Rank yourself once, then save your list.",
      },
      { status: 401 }
    )
  }

  const withinIpBudget = await consumeWriteBudget(
    request,
    "visitor_rankings",
    30,
    1000 * 60 * 60 * 24
  )
  if (!withinIpBudget) {
    return NextResponse.json(
      {
        error: "rate_limited",
        hint: "Too many ranking saves from this network today.",
      },
      { status: 429 }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 })
  }

  const payload = body as { displayName?: unknown; athleteIds?: unknown }
  const displayName = sanitizeDisplayName(payload.displayName)
  const athleteIds = sanitizeAthleteIds(payload.athleteIds)
  if (!displayName || !athleteIds) {
    return NextResponse.json(
      { error: "invalid_ranking", hint: "Need a name and 1–10 known athletes." },
      { status: 400 }
    )
  }

  await sql(
    `insert into visitor_rankings (visitor_id, display_name, athlete_ids, updated_at)
     values ($1, $2, $3, now())
     on conflict (visitor_id) do update set
       display_name = excluded.display_name,
       athlete_ids = excluded.athlete_ids,
       updated_at = now()`,
    [visitorId, displayName, athleteIds]
  )

  const rows = await sql<RankingRow>(
    `select visitor_id, display_name, athlete_ids, updated_at::text
     from visitor_rankings
     order by updated_at desc
     limit 500`
  )
  const community = aggregateCommunity(rows.map((r) => r.athlete_ids))
  const response = NextResponse.json(
    {
      ok: true,
      submissionCount: rows.length,
      mine: {
        displayName,
        athleteIds,
        updatedAt: new Date().toISOString(),
      },
      community,
      recent: rows.slice(0, 12).map((r) => ({
        displayName: r.display_name,
        athleteIds: r.athlete_ids,
        updatedAt: r.updated_at,
      })),
    },
    { headers: { "cache-control": "private, no-store" } }
  )
  return withVisitorCookie(response, visitorId)
}
