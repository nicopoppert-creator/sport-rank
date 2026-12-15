import { NextResponse } from "next/server"

import { sql } from "@/lib/db"

export function visitorCookie(request: Request): string | null {
  const cookie = request.headers.get("cookie") || ""
  const match = cookie.match(/(?:^|;\s*)fi_visitor=([a-zA-Z0-9_-]{16,64})/)
  return match?.[1] ?? null
}

export function newVisitorId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(18))
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
}

export function withVisitorCookie(response: NextResponse, visitorId: string) {
  response.cookies.set("fi_visitor", visitorId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 400,
  })
  return response
}

export function sameOriginWriteAllowed(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site")
  if (site == null) return true
  return site === "same-origin" || site === "none"
}

/** Best-effort client IP for write budgets (proxy headers on hosted apps). */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim()
    if (first) return first.slice(0, 128)
  }
  const real = request.headers.get("x-real-ip")?.trim()
  if (real) return real.slice(0, 128)
  return "unknown"
}

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest("SHA-256", data)
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("")
}

/**
 * IP-scoped write budget. Dropping the visitor cookie cannot reset this limit.
 * Returns false when the caller is over budget.
 */
export async function consumeWriteBudget(
  request: Request,
  bucket: string,
  limit: number,
  windowMs: number
): Promise<boolean> {
  const ip = clientIp(request)
  const clientKey = await sha256Hex(`ip:${ip}`)
  const windowStart = new Date(
    Math.floor(Date.now() / windowMs) * windowMs
  ).toISOString()

  try {
    await sql(
      `insert into write_rate_limits (bucket, client_key, window_start, hit_count)
       values ($1, $2, $3::timestamptz, 1)
       on conflict (bucket, client_key, window_start)
       do update set hit_count = write_rate_limits.hit_count + 1`,
      [bucket, clientKey, windowStart]
    )
    const rows = await sql<{ hit_count: string | number }>(
      `select hit_count
       from write_rate_limits
       where bucket = $1 and client_key = $2 and window_start = $3::timestamptz`,
      [bucket, clientKey, windowStart]
    )
    return Number(rows[0]?.hit_count || 0) <= limit
  } catch {
    // If the rate-limit table is missing during a rolling migrate, fail closed
    // for anonymous IPs we cannot track — still allow known cookies lightly.
    return Boolean(visitorCookie(request))
  }
}

/** Writes require an established visitor cookie (set by a prior GET). */
export function requireVisitorId(request: Request): string | null {
  return visitorCookie(request)
}

export function sanitizeDisplayName(raw: unknown): string | null {
  if (typeof raw !== "string") return null
  const name = raw.trim().replace(/\s+/g, " ").slice(0, 40)
  if (name.length < 1) return null
  return name
}
