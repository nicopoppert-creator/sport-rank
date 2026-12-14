"use client"

import { useEffect, useState } from "react"
import { ExternalLink, Newspaper, Play, ShoppingBag } from "lucide-react"

import type { Athlete } from "@/lib/athletes"
import type { AthleteMediaPayload } from "@/lib/athlete-media-types"

function formatWhen(value?: string | null): string | null {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Europe/Vienna",
  })
}

export function AthleteMediaPanel({ athlete }: { athlete: Athlete }) {
  const [data, setData] = useState<AthleteMediaPayload | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    ;(async () => {
      try {
        const res = await fetch(
          `/api/athlete-media?id=${encodeURIComponent(athlete.id)}`,
          { credentials: "same-origin" }
        )
        if (!res.ok) throw new Error(`Could not load media (${res.status})`)
        const json = (await res.json()) as AthleteMediaPayload
        if (!cancelled) setData(json)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load media")
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [athlete.id])

  return (
    <div className="space-y-3">
    <div className="grid gap-3 sm:grid-cols-2">
      <section className="rounded-xl border border-stone-200 bg-white px-3 py-3">
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-stone-800">
          <Newspaper className="size-4 text-emerald-800" />
          Current news
        </div>
        {loading ? (
          <p className="text-xs text-stone-500">Loading headlines…</p>
        ) : error ? (
          <p className="text-xs text-red-700">{error}</p>
        ) : (
          <ul className="space-y-2">
            {(data?.news || []).map((item) => (
              <li key={item.url}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-start gap-2 text-sm text-emerald-950 underline-offset-2 hover:underline"
                >
                  <ExternalLink className="mt-0.5 size-3.5 shrink-0 text-stone-400 group-hover:text-emerald-800" />
                  <span>
                    <span className="leading-snug">{item.title}</span>
                    <span className="mt-0.5 block text-xs text-stone-400">
                      {item.source}
                      {formatWhen(item.publishedAt)
                        ? ` · ${formatWhen(item.publishedAt)}`
                        : ""}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
        {data?.search.news ? (
          <a
            href={data.search.news}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex text-xs font-medium text-emerald-900 underline-offset-2 hover:underline"
          >
            More on Google News
          </a>
        ) : null}
      </section>

      <section className="rounded-xl border border-stone-200 bg-white px-3 py-3">
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-stone-800">
          <Play className="size-4 text-emerald-800" />
          YouTube
        </div>
        {loading ? (
          <p className="text-xs text-stone-500">Loading videos…</p>
        ) : error ? (
          <p className="text-xs text-red-700">{error}</p>
        ) : (
          <ul className="space-y-2">
            {(data?.videos || []).map((item) => (
              <li key={item.url}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-start gap-2 text-sm text-emerald-950 underline-offset-2 hover:underline"
                >
                  <ExternalLink className="mt-0.5 size-3.5 shrink-0 text-stone-400 group-hover:text-emerald-800" />
                  <span>
                    <span className="leading-snug">{item.title}</span>
                    <span className="mt-0.5 block text-xs text-stone-400">
                      {item.source}
                      {formatWhen(item.publishedAt)
                        ? ` · ${formatWhen(item.publishedAt)}`
                        : ""}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-emerald-900">
          {data?.youtubeChannelUrl ? (
            <a
              href={data.youtubeChannelUrl}
              target="_blank"
              rel="noreferrer"
              className="underline-offset-2 hover:underline"
            >
              Official channel
            </a>
          ) : null}
          {data?.search.youtubeHighlights ? (
            <a
              href={data.search.youtubeHighlights}
              target="_blank"
              rel="noreferrer"
              className="underline-offset-2 hover:underline"
            >
              Highlights search
            </a>
          ) : null}
          {data?.search.youtubePeak ? (
            <a
              href={data.search.youtubePeak}
              target="_blank"
              rel="noreferrer"
              className="underline-offset-2 hover:underline"
            >
              Peak-moment search
            </a>
          ) : null}
        </div>
      </section>
    </div>

      <section className="rounded-xl border border-stone-200 bg-white px-3 py-3">
        <div className="mb-1 flex flex-wrap items-center gap-2 text-sm font-medium text-stone-800">
          <ShoppingBag className="size-4 text-emerald-800" />
          Merch
          {data && !loading ? (
            <span className="text-xs font-normal text-stone-500">
              {data.affiliateEnabled
                ? "Amazon links use your Associates tag"
                : "Shop links ready — add AMAZON_ASSOCIATE_TAG for commissions"}
            </span>
          ) : null}
        </div>
        {loading ? (
          <p className="text-xs text-stone-500">Loading shop links…</p>
        ) : error ? (
          <p className="text-xs text-red-700">{error}</p>
        ) : (
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {(data?.merch || []).map((item) => (
              <li key={item.url}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer sponsored"
                  className="group flex items-start gap-2 rounded-lg border border-stone-100 px-2.5 py-2 text-sm text-emerald-950 hover:border-emerald-800/20 hover:bg-emerald-50/40"
                >
                  <ExternalLink className="mt-0.5 size-3.5 shrink-0 text-stone-400 group-hover:text-emerald-800" />
                  <span>
                    <span className="leading-snug">{item.title}</span>
                    <span className="mt-0.5 block text-xs text-stone-400">
                      {item.retailer}
                      {item.affiliate ? " · affiliate" : ""}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
