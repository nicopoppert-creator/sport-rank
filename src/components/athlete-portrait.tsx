"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import type { Athlete } from "@/lib/athletes"

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase()
}

export function AthletePortrait({
  athlete,
  rank,
  className,
  size = "md",
}: {
  athlete: Pick<Athlete, "name" | "imageUrl">
  rank?: number
  className?: string
  size?: "sm" | "md" | "lg"
}) {
  const [failed, setFailed] = useState(false)
  const showImage = Boolean(athlete.imageUrl) && !failed
  const dim =
    size === "lg"
      ? "size-14 sm:size-16"
      : size === "sm"
        ? "size-9"
        : "size-11 sm:size-12"

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-xl bg-stone-100 ring-1 ring-stone-900/5",
        dim,
        className
      )}
    >
      {showImage ? (
        // Wikimedia thumbs; plain img avoids next/image remote config for many hosts.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={athlete.imageUrl!}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="size-full object-cover object-top"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="flex size-full items-center justify-center bg-gradient-to-br from-stone-100 to-emerald-50 font-display text-sm text-stone-600 sm:text-base">
          {initials(athlete.name)}
        </div>
      )}
      {rank != null ? (
        <span
          className={cn(
            "absolute bottom-0.5 left-0.5 flex min-w-5 items-center justify-center rounded-md px-1 font-display text-[10px] leading-4 tabular-nums text-white shadow-sm sm:min-w-6 sm:text-[11px]",
            rank === 1 && "bg-emerald-800",
            rank === 2 && "bg-teal-700",
            rank === 3 && "bg-stone-700",
            rank > 3 && "bg-stone-900/75"
          )}
        >
          {rank}
        </span>
      ) : null}
    </div>
  )
}
