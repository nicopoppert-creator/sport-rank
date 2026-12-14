import { NextResponse } from "next/server"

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

export function sanitizeDisplayName(raw: unknown): string | null {
  if (typeof raw !== "string") return null
  const name = raw.trim().replace(/\s+/g, " ").slice(0, 40)
  if (name.length < 1) return null
  return name
}
