import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/home', '/member', '/community', '/profile', '/resources', '/documents', '/director', '/practice', '/search', '/directory', '/sign-in', '/register', '/forgot-password', '/reset-password'] },
    sitemap: 'https://www.sosinspires.org/sitemap.xml',
  }
}
