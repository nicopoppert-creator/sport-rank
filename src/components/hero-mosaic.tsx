import type { HeroPortrait } from "@/lib/hero-athletes"

/**
 * Full-bleed athlete portrait plane for the hero.
 * Decorative only — no labels, badges, or cards on the media.
 */
export function HeroMosaic({ portraits }: { portraits: HeroPortrait[] }) {
  // Duplicate a short slice so the slow horizontal drift can loop cleanly.
  const strip = [...portraits, ...portraits.slice(0, 24)]

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="hero-mosaic-drift absolute inset-[-6%]">
        <div className="hero-mosaic-grid grid w-[120%] grid-cols-6 gap-[3px] sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12">
          {strip.slice(0, 96).map((athlete, index) => (
            <div
              key={`${athlete.id}-${index}`}
              className="hero-mosaic-cell relative aspect-square overflow-hidden bg-emerald-950/50"
              style={{ animationDelay: `${(index % 18) * 45}ms` }}
            >
              {/* Wikimedia thumbs; plain img avoids next/image host config. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={athlete.imageUrl}
                alt=""
                loading={index < 24 ? "eager" : "lazy"}
                decoding="async"
                referrerPolicy="no-referrer"
                className="size-full scale-[1.04] object-cover object-top opacity-90"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Readability veil — keeps brand/copy legible over the mosaic */}
      <div className="absolute inset-0 bg-[linear-gradient(160deg,rgba(6,32,22,0.72)_0%,rgba(11,61,42,0.55)_38%,rgba(15,60,55,0.68)_72%,rgba(8,28,24,0.82)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(255,255,255,0.12),transparent_55%)]" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#061914]/90 to-transparent" />
    </div>
  )
}
