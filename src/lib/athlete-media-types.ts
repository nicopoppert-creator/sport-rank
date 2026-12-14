export type MediaLink = {
  title: string
  url: string
  source: string
  publishedAt?: string | null
}

export type MerchLink = {
  title: string
  url: string
  retailer: string
  affiliate: boolean
}

export type AthleteMediaPayload = {
  athleteId: string
  name: string
  news: MediaLink[]
  videos: MediaLink[]
  merch: MerchLink[]
  search: {
    news: string
    youtube: string
    youtubeHighlights: string
    youtubePeak?: string | null
  }
  youtubeChannelUrl: string | null
  affiliateEnabled: boolean
  fetchedAt: string
}
