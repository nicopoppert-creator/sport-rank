import { NextResponse } from "next/server"

import {
  fetchGoogleNews,
  fetchYoutubeChannelVideos,
  findAthlete,
  mediaSearchUrls,
  merchLinks,
  youtubeSearchVideoLinks,
  type AthleteMediaPayload,
} from "@/lib/athlete-media"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get("id")?.trim()
  if (!id) {
    return NextResponse.json({ error: "missing_id" }, { status: 400 })
  }

  const athlete = findAthlete(id)
  if (!athlete) {
    return NextResponse.json({ error: "not_found" }, { status: 404 })
  }

  const search = mediaSearchUrls(athlete)
  const youtubeChannelId = athlete.youtubeChannelId || null

  const [news, channelVideos] = await Promise.all([
    fetchGoogleNews(athlete),
    youtubeChannelId
      ? fetchYoutubeChannelVideos(youtubeChannelId)
      : Promise.resolve([]),
  ])

  // Prefer actionable watch links (highlights / peak moment) first; channel
  // uploads are often brand content, so keep them as extras.
  const videos = [
    ...youtubeSearchVideoLinks(athlete),
    ...channelVideos.slice(0, 3),
  ]
  const merch = merchLinks(athlete)

  const payload: AthleteMediaPayload = {
    athleteId: athlete.id,
    name: athlete.name,
    news:
      news.length > 0
        ? news
        : [
            {
              title: `Latest news about ${athlete.name}`,
              url: search.news,
              source: "Google News search",
            },
          ],
    videos,
    merch: merch.links,
    search,
    youtubeChannelUrl: youtubeChannelId
      ? `https://www.youtube.com/channel/${youtubeChannelId}`
      : null,
    affiliateEnabled: merch.affiliateEnabled,
    fetchedAt: new Date().toISOString(),
  }

  return NextResponse.json(payload, {
    headers: {
      "cache-control": "public, s-maxage=900, stale-while-revalidate=3600",
    },
  })
}
