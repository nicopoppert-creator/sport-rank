export type MediaLink = {
  title: string
  url: string
  source: string
  publishedAt?: string | null
}

export type AthleteMediaPayload = {
  athleteId: string
  name: string
  news: MediaLink[]
  videos: MediaLink[]
  search: {
    news: string
    youtube: string
    youtubeHighlights: string
    youtubePeak?: string | null
  }
  youtubeChannelUrl: string | null
  fetchedAt: string
}
