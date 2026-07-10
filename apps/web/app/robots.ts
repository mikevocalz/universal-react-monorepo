import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/home', '/events', '/community', '/profile', '/media', '/resources', '/documents', '/director', '/practice', '/search', '/directory', '/sign-in', '/register'] },
    sitemap: 'https://www.sosinspires.org/sitemap.xml',
  }
}
