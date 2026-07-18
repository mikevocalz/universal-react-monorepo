import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://www.sosinspires.org'
  return [
    { url: base, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/about`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/events`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/programs`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/media`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/contact`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/join`, changeFrequency: 'monthly', priority: 0.9 },
  ]
}
