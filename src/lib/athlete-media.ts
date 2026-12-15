import type { Athlete } from "@/lib/athletes"
import { findAthleteById } from "@/lib/athletes-data"
import type {
  AthleteMediaPayload,
  MediaLink,
  MerchLink,
} from "@/lib/athlete-media-types"

export type { AthleteMediaPayload, MediaLink, MerchLink }

const UA =
  "FieldIndex/1.0 (athlete media; open ranking demo; https://cursor.com)"

export function findAthlete(id: string): Athlete | undefined {
  return findAthleteById(id)
}

export function mediaSearchUrls(athlete: Athlete) {
  const q = `${athlete.name} ${athlete.sport}`
  const peakQ =
    athlete.peakYear && athlete.peakGame
      ? `${athlete.name} ${athlete.peakYear} ${athlete.peakGame}`
      : null
  return {
    news: `https://news.google.com/search?q=${encodeURIComponent(q)}&hl=en-US&gl=US&ceid=US:en`,
    youtube: `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
    youtubeHighlights: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${athlete.name} highlights`)}`,
    youtubePeak: peakQ
      ? `https://www.youtube.com/results?search_query=${encodeURIComponent(peakQ)}`
      : null,
  }
}

function decodeXml(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim()
}

function firstMatch(text: string, patterns: RegExp[]): string | null {
  for (const pattern of patterns) {
    const m = text.match(pattern)
    if (m?.[1]) return decodeXml(m[1])
  }
  return null
}

export function parseRssOrAtom(xml: string, limit = 5): MediaLink[] {
  const items: MediaLink[] = []
  const chunks = xml.split(/<(?:item|entry)[\s>]/i).slice(1)
  for (const chunk of chunks) {
    const title = firstMatch(chunk, [
      /<title[^>]*><!\[CDATA\[([\s\S]*?)\]\]><\/title>/i,
      /<title[^>]*>([\s\S]*?)<\/title>/i,
    ])
    const link =
      firstMatch(chunk, [
        /<link[^>]*href=["']([^"']+)["'][^>]*rel=["']alternate["'][^>]*>/i,
        /<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["'][^>]*>/i,
        /<link[^>]*href=["']([^"']+)["'][^>]*>/i,
        /<link[^>]*>([\s\S]*?)<\/link>/i,
        /<yt:videoId>([^<]+)<\/yt:videoId>/i,
        /<id>yt:video:([^<]+)<\/id>/i,
      ]) || null
    if (!title || !link) continue
    let url = link.trim()
    if (/^[\w-]{6,}$/.test(url) && !url.includes("://")) {
      url = `https://www.youtube.com/watch?v=${url}`
    }
    if (!/^https?:\/\//i.test(url)) continue
    const publishedAt = firstMatch(chunk, [
      /<pubDate>([\s\S]*?)<\/pubDate>/i,
      /<published>([\s\S]*?)<\/published>/i,
      /<updated>([\s\S]*?)<\/updated>/i,
    ])
    items.push({
      title: title.replace(/\s+/g, " ").trim(),
      url,
      source: url.includes("youtube.com") ? "YouTube" : "News",
      publishedAt,
    })
    if (items.length >= limit) break
  }
  return items
}

async function fetchText(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*" },
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return null
    return await res.text()
  } catch {
    return null
  }
}

export async function fetchGoogleNews(athlete: Athlete): Promise<MediaLink[]> {
  const q = `${athlete.name} ${athlete.sport}`
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-US&gl=US&ceid=US:en`
  const xml = await fetchText(url)
  if (!xml) return []
  return parseRssOrAtom(xml, 5).map((item) => ({
    ...item,
    source: "Google News",
  }))
}

export async function fetchYoutubeChannelVideos(
  channelId: string
): Promise<MediaLink[]> {
  const url = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`
  const xml = await fetchText(url)
  if (!xml) return []
  return parseRssOrAtom(xml, 5).map((item) => ({
    ...item,
    source: "YouTube channel",
  }))
}

/** Fallback video deep-links when no channel RSS is available. */
export function youtubeSearchVideoLinks(athlete: Athlete): MediaLink[] {
  const search = mediaSearchUrls(athlete)
  const links: MediaLink[] = [
    {
      title: `${athlete.name} highlights on YouTube`,
      url: search.youtubeHighlights,
      source: "YouTube search",
    },
    {
      title: `${athlete.name} — latest videos`,
      url: search.youtube,
      source: "YouTube search",
    },
  ]
  if (search.youtubePeak) {
    links.push({
      title: `Peak moment: ${athlete.peakGame || athlete.peakYear}`,
      url: search.youtubePeak,
      source: "YouTube search",
    })
  }
  return links
}

function amazonDomain(): { host: string; defaultTagParam: string } {
  const market = (process.env.AMAZON_MARKETPLACE || "de").toLowerCase()
  if (market === "com" || market === "us") {
    return { host: "www.amazon.com", defaultTagParam: "tag" }
  }
  if (market === "co.uk" || market === "uk") {
    return { host: "www.amazon.co.uk", defaultTagParam: "tag" }
  }
  return { host: "www.amazon.de", defaultTagParam: "tag" }
}

/**
 * Merch deep-links. Amazon Associates commissions require AMAZON_ASSOCIATE_TAG
 * (and an approved Associates account for that marketplace).
 */
export function merchLinks(athlete: Athlete): {
  links: MerchLink[]
  affiliateEnabled: boolean
} {
  const tag = process.env.AMAZON_ASSOCIATE_TAG?.trim() || ""
  const affiliateEnabled = tag.length > 0
  const { host, defaultTagParam } = amazonDomain()
  const jerseyQ = `${athlete.name} jersey`
  const merchQ = `${athlete.name} merchandise`
  const kitQ = `${athlete.name} ${athlete.sport} kit`

  const amazonSearch = (query: string, title: string): MerchLink => {
    const params = new URLSearchParams({ k: query })
    if (affiliateEnabled) params.set(defaultTagParam, tag)
    return {
      title,
      url: `https://${host}/s?${params.toString()}`,
      retailer: host.replace("www.", ""),
      affiliate: affiliateEnabled,
    }
  }

  const links: MerchLink[] = [
    amazonSearch(jerseyQ, `${athlete.name} jersey / shirt`),
    amazonSearch(merchQ, `${athlete.name} merchandise`),
    amazonSearch(kitQ, `${athlete.name} ${athlete.sport} gear`),
    {
      title: `${athlete.name} on Fanatics`,
      url: `https://www.fanatics.com/search/${encodeURIComponent(athlete.name)}`,
      retailer: "fanatics.com",
      affiliate: false,
    },
    {
      title: `${athlete.name} official / club store search`,
      url: `https://www.google.com/search?q=${encodeURIComponent(`${athlete.name} official store merchandise`)}`,
      retailer: "Google",
      affiliate: false,
    },
  ]

  return { links, affiliateEnabled }
}
