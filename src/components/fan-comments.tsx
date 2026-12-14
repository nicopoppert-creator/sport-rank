"use client"

import { useEffect, useState, useTransition } from "react"
import { MessageCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Athlete } from "@/lib/athletes"

type Comment = {
  id: number
  athleteId: string
  displayName: string
  body: string
  createdAt: string
  mine: boolean
}

function formatWhen(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Vienna",
  })
}

export function FanComments({ athlete }: { athlete: Athlete }) {
  const [comments, setComments] = useState<Comment[]>([])
  const [displayName, setDisplayName] = useState("")
  const [body, setBody] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    ;(async () => {
      try {
        const res = await fetch(
          `/api/athlete-comments?athleteId=${encodeURIComponent(athlete.id)}`,
          { credentials: "same-origin" }
        )
        if (!res.ok) throw new Error(`Could not load comments (${res.status})`)
        const json = (await res.json()) as { comments: Comment[] }
        if (!cancelled) setComments(json.comments || [])
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load comments")
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [athlete.id])

  function submit() {
    setError(null)
    startTransition(async () => {
      try {
        const res = await fetch("/api/athlete-comments", {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            athleteId: athlete.id,
            displayName,
            body,
          }),
        })
        const json = await res.json()
        if (!res.ok) {
          throw new Error(json.hint || json.error || `Post failed (${res.status})`)
        }
        setComments(json.comments || [])
        setBody("")
      } catch (err) {
        setError(err instanceof Error ? err.message : "Post failed")
      }
    })
  }

  return (
    <section className="rounded-xl border border-stone-200 bg-white px-3 py-3 sm:px-4">
      <div className="mb-3 flex items-center gap-2 text-sm font-medium text-stone-800">
        <MessageCircle className="size-4 text-emerald-800" />
        Fan comments
        <span className="text-xs font-normal text-stone-500">
          {loading ? "…" : `${comments.length} shown`}
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-[10rem_1fr_auto]">
        <Input
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Your name"
          maxLength={40}
          aria-label="Display name"
        />
        <Input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={`Say something about ${athlete.name}…`}
          maxLength={500}
          aria-label="Comment"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              if (!pending && displayName.trim() && body.trim()) submit()
            }
          }}
        />
        <Button
          type="button"
          onClick={submit}
          disabled={pending || !displayName.trim() || !body.trim()}
          className="bg-emerald-900 text-white hover:bg-emerald-800"
        >
          {pending ? "Posting…" : "Post"}
        </Button>
      </div>
      {error ? <p className="mt-2 text-xs text-red-700">{error}</p> : null}

      <div className="mt-4 space-y-3">
        {loading ? (
          <p className="text-xs text-stone-500">Loading comments…</p>
        ) : comments.length === 0 ? (
          <p className="rounded-lg border border-dashed border-stone-200 px-3 py-6 text-center text-sm text-stone-500">
            No fan comments yet. Be the first.
          </p>
        ) : (
          comments.map((comment) => (
            <article
              key={comment.id}
              className="rounded-lg border border-stone-100 bg-stone-50/80 px-3 py-2.5"
            >
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs text-stone-500">
                <span className="font-medium text-stone-800">
                  {comment.displayName}
                </span>
                <span>{formatWhen(comment.createdAt)}</span>
                {comment.mine ? (
                  <span className="text-emerald-800">you</span>
                ) : null}
              </div>
              <p className="mt-1 text-sm leading-relaxed text-stone-700">
                {comment.body}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  )
}
