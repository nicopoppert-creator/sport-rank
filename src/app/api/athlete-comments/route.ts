import { NextResponse } from "next/server"

import { athletes } from "@/lib/athletes-data"
import { sql } from "@/lib/db"
import {
  consumeWriteBudget,
  newVisitorId,
  requireVisitorId,
  sameOriginWriteAllowed,
  sanitizeDisplayName,
  visitorCookie,
  withVisitorCookie,
} from "@/lib/visitor"

type CommentRow = {
  id: string | number
  athlete_id: string
  visitor_id: string
  display_name: string
  body: string
  created_at: string
}

const athleteIds = new Set(athletes.map((a) => a.id))

function sanitizeBody(raw: unknown): string | null {
  if (typeof raw !== "string") return null
  const body = raw.trim().replace(/\s+/g, " ").slice(0, 500)
  if (body.length < 1) return null
  return body
}

function mapComment(row: CommentRow, visitorId: string) {
  return {
    id: Number(row.id),
    athleteId: row.athlete_id,
    displayName: row.display_name,
    body: row.body,
    createdAt: row.created_at,
    mine: row.visitor_id === visitorId,
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const athleteId = searchParams.get("athleteId")?.trim()
  if (!athleteId || !athleteIds.has(athleteId)) {
    return NextResponse.json({ error: "invalid_athlete" }, { status: 400 })
  }

  const visitorId = visitorCookie(request) || newVisitorId()
  const rows = await sql<CommentRow>(
    `select id, athlete_id, visitor_id, display_name, body, created_at::text
     from fan_comments
     where athlete_id = $1
     order by created_at desc
     limit 50`,
    [athleteId]
  )

  const response = NextResponse.json(
    {
      athleteId,
      comments: rows.map((row) => mapComment(row, visitorId)),
      count: rows.length,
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
        hint: "Open the athlete card once, then post your comment.",
      },
      { status: 401 }
    )
  }

  const withinIpBudget = await consumeWriteBudget(
    request,
    "fan_comments",
    40,
    1000 * 60 * 60 * 24
  )
  if (!withinIpBudget) {
    return NextResponse.json(
      { error: "rate_limited", hint: "Too many comments from this network today." },
      { status: 429 }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 })
  }

  const payload = body as {
    athleteId?: unknown
    displayName?: unknown
    body?: unknown
  }
  const athleteId =
    typeof payload.athleteId === "string" ? payload.athleteId.trim() : ""
  const displayName = sanitizeDisplayName(payload.displayName)
  const commentBody = sanitizeBody(payload.body)

  if (!athleteId || !athleteIds.has(athleteId) || !displayName || !commentBody) {
    return NextResponse.json(
      {
        error: "invalid_comment",
        hint: "Need a known athlete, a name, and a comment (max 500 chars).",
      },
      { status: 400 }
    )
  }

  // Soft rate limit: max 8 comments per visitor per athlete per day.
  const recent = await sql<{ count: string | number }>(
    `select count(*)::int as count
     from fan_comments
     where visitor_id = $1
       and athlete_id = $2
       and created_at > now() - interval '1 day'`,
    [visitorId, athleteId]
  )
  const count = Number(recent[0]?.count || 0)
  if (count >= 8) {
    return NextResponse.json(
      { error: "rate_limited", hint: "Too many comments on this athlete today." },
      { status: 429 }
    )
  }

  const inserted = await sql<CommentRow>(
    `insert into fan_comments (athlete_id, visitor_id, display_name, body)
     values ($1, $2, $3, $4)
     returning id, athlete_id, visitor_id, display_name, body, created_at::text`,
    [athleteId, visitorId, displayName, commentBody]
  )

  const rows = await sql<CommentRow>(
    `select id, athlete_id, visitor_id, display_name, body, created_at::text
     from fan_comments
     where athlete_id = $1
     order by created_at desc
     limit 50`,
    [athleteId]
  )

  const response = NextResponse.json(
    {
      ok: true,
      comment: inserted[0] ? mapComment(inserted[0], visitorId) : null,
      comments: rows.map((row) => mapComment(row, visitorId)),
      count: rows.length,
    },
    { headers: { "cache-control": "private, no-store" } }
  )
  return withVisitorCookie(response, visitorId)
}
